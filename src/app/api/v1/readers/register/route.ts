import { getPayload } from 'payload'
import { z } from 'zod'
import config from '@payload-config'
import { PRIVATE_NO_STORE, isSameOriginMutation, readJSONBody } from '../../../../../lib/http'
import { consumeRateLimit, getClientAddress } from '../../../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

const registrationSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(12).max(128),
  displayName: z.string().trim().min(1).max(100),
}).strict()

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return Response.json({ error: 'Request origin was not accepted.' }, { status: 403, headers: PRIVATE_NO_STORE })
  }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return Response.json({ error: 'Content-Type must be application/json.' }, { status: 415, headers: PRIVATE_NO_STORE })
  }
  const body = await readJSONBody(request)
  const parsed = registrationSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: 'Provide a valid email, a display name, and a password of 12 to 128 characters.' }, {
      status: 400,
      headers: PRIVATE_NO_STORE,
    })
  }

  const payload = await getPayload({ config })
  const allowed = await consumeRateLimit(payload, 'reader-registration', getClientAddress(request.headers), 3, 3600)
  if (!allowed) {
    return Response.json({ error: 'Registration limit reached. Try again later.' }, {
      status: 429,
      headers: { ...PRIVATE_NO_STORE, 'Retry-After': '3600' },
    })
  }

  try {
    await payload.create({
      collection: 'readers',
      data: parsed.data,
      overrideAccess: true,
    })
  } catch {
    return Response.json({ error: 'Unable to create the account. The email may already be registered.' }, {
      status: 400,
      headers: PRIVATE_NO_STORE,
    })
  }

  return Response.json({ status: 'created' }, { status: 201, headers: PRIVATE_NO_STORE })
}
