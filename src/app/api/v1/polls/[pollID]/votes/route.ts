import { getAuthenticatedReader, getPublicArticleID, PRIVATE_NO_STORE, isSameOriginMutation, readJSONBody } from '../../../../../../lib/http'
import { consumeRateLimit, getClientAddress } from '../../../../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ pollID: string }> }

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOriginMutation(request)) {
    return Response.json({ error: 'Request origin was not accepted.' }, { status: 403, headers: PRIVATE_NO_STORE })
  }
  const { pollID: candidate } = await params
  const pollID = getPublicArticleID(candidate)
  const body = await readJSONBody(request)
  const optionID = typeof body === 'object' && body !== null && 'optionID' in body
    ? (body as { optionID?: unknown }).optionID
    : null
  if (pollID === null || typeof optionID !== 'string' || optionID.length > 40) {
    return Response.json({ error: 'Provide a valid poll and option.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }

  const { payload, reader } = await getAuthenticatedReader(request)
  if (!reader) {
    return Response.json({ error: 'Sign in to vote.' }, { status: 401, headers: PRIVATE_NO_STORE })
  }
  const allowed = await consumeRateLimit(payload, 'poll-vote', getClientAddress(request.headers), 10, 60)
  if (!allowed) {
    return Response.json({ error: 'Vote limit reached.' }, { status: 429, headers: PRIVATE_NO_STORE })
  }
  const existing = await payload.find({
    collection: 'poll-votes',
    where: {
      and: [
        { poll: { equals: pollID } },
        { reader: { equals: reader.id } },
      ],
    },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  if (existing.totalDocs > 0) {
    return Response.json({ error: 'You have already voted in this poll.' }, { status: 409, headers: PRIVATE_NO_STORE })
  }
  try {
    await payload.create({
      collection: 'poll-votes',
      data: { poll: pollID, optionID, reader: reader.id },
      draft: false,
      user: { id: reader.id, collection: 'readers' },
      overrideAccess: false,
    })
  } catch {
    return Response.json({ error: 'Vote could not be recorded. Check that the poll is open and the option is valid.' }, {
      status: 400,
      headers: PRIVATE_NO_STORE,
    })
  }
  return Response.json({ status: 'recorded' }, { status: 201, headers: PRIVATE_NO_STORE })
}
