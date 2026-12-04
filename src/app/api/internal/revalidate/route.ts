import { timingSafeEqual } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getPublicArticleID, PRIVATE_NO_STORE, readJSONBody } from '../../../../lib/http'

export const dynamic = 'force-dynamic'

function isAuthorized(request: Request): boolean {
  const supplied = request.headers.get('x-internal-task-key')
  const expected = process.env.PAYLOAD_SECRET
  if (!supplied || !expected) return false
  const suppliedBytes = Buffer.from(supplied)
  const expectedBytes = Buffer.from(expected)
  return suppliedBytes.length === expectedBytes.length && timingSafeEqual(suppliedBytes, expectedBytes)
}

function articlePaths(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (path): path is string =>
      typeof path === 'string' &&
      path.startsWith('/') &&
      !path.startsWith('//') &&
      !path.includes('\\') &&
      path.length <= 512,
  )
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ error: 'Not authorized.' }, { status: 401, headers: PRIVATE_NO_STORE })
  }
  const body = await readJSONBody(request)
  const eventID = body && typeof body === 'object' && 'eventID' in body
    ? getPublicArticleID(String((body as { eventID?: unknown }).eventID))
    : null
  if (eventID === null) {
    return Response.json({ error: 'Invalid publish event.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }

  const payload = await getPayload({ config })
  const event = await payload.findByID({
    collection: 'publish-events',
    id: eventID,
    depth: 0,
    overrideAccess: true,
  }).catch(() => null)
  if (!event) {
    return Response.json({ error: 'Publish event not found.' }, { status: 404, headers: PRIVATE_NO_STORE })
  }
  if (event.status === 'delivered') {
    return Response.json({ status: 'delivered' }, { headers: PRIVATE_NO_STORE })
  }

  const paths = articlePaths(event.paths)
  if (!paths.length) {
    return Response.json({ error: 'Publish event contains no safe cache paths.' }, { status: 500, headers: PRIVATE_NO_STORE })
  }
  for (const path of paths) revalidatePath(path)
  return Response.json({ status: 'revalidated', paths: paths.length }, { headers: PRIVATE_NO_STORE })
}
