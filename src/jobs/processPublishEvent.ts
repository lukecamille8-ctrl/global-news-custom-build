import { getServerEnv } from '../lib/env'

type PublishEventInput = {
  eventID?: number
}

export async function processPublishEvent({ input, req }: {
  input: PublishEventInput
  req: { payload: import('payload').Payload; context?: Record<string, unknown> }
}) {
  if (!Number.isSafeInteger(input.eventID) || !input.eventID) {
    throw new Error('Publish event job is missing a valid event identifier.')
  }
  const event = await req.payload.findByID({
    collection: 'publish-events',
    id: input.eventID,
    depth: 0,
    overrideAccess: true,
  })
  if (event.status === 'delivered') return { output: { status: 'delivered' } }
  const attempt = (event.attempts ?? 0) + 1
  await req.payload.update({
    collection: 'publish-events',
    id: event.id,
    data: { attempts: attempt, lastAttemptAt: new Date().toISOString(), lastError: null },
    overrideAccess: true,
  })

  const siteURL = getServerEnv().NEXT_PUBLIC_SITE_URL
  let response: Response
  try {
    response = await fetch(new URL('/api/internal/revalidate', siteURL), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Task-Key': getServerEnv().PAYLOAD_SECRET,
      },
      body: JSON.stringify({ eventID: event.id }),
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    await req.payload.update({
      collection: 'publish-events',
      id: event.id,
      data: { lastError: 'The application revalidation endpoint could not be reached.' },
      overrideAccess: true,
    })
    throw new Error('Publish invalidation endpoint could not be reached.')
  }

  if (!response.ok) {
    await req.payload.update({
      collection: 'publish-events',
      id: event.id,
      data: { lastError: `Revalidation endpoint returned HTTP ${response.status}.` },
      overrideAccess: true,
    })
    throw new Error(`Publish invalidation endpoint returned HTTP ${response.status}.`)
  }

  await req.payload.update({
    collection: 'publish-events',
    id: event.id,
    data: {
      status: 'delivered',
      deliveredAt: new Date().toISOString(),
      lastError: null,
    },
    overrideAccess: true,
  })
  return { output: { status: 'delivered' } }
}
