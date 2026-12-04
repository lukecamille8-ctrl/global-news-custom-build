import { z } from 'zod'
import { getAuthenticatedReader, getPublicArticleID, PRIVATE_NO_STORE, isSameOriginMutation, readJSONBody } from '../../../../../../lib/http'
import { consumeRateLimit, getClientAddress } from '../../../../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ articleID: string }> }
const reactionSchema = z.object({ kind: z.enum(['helpful', 'important']) }).strict()

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOriginMutation(request)) {
    return Response.json({ error: 'Request origin was not accepted.' }, { status: 403, headers: PRIVATE_NO_STORE })
  }
  const { articleID: candidate } = await params
  const articleID = getPublicArticleID(candidate)
  const body = reactionSchema.safeParse(await readJSONBody(request))
  if (articleID === null || !body.success) {
    return Response.json({ error: 'Provide a valid story and reaction.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }
  const { payload, reader } = await getAuthenticatedReader(request)
  if (!reader) {
    return Response.json({ error: 'Sign in to react to a story.' }, { status: 401, headers: PRIVATE_NO_STORE })
  }
  const allowed = await consumeRateLimit(payload, 'reaction', getClientAddress(request.headers), 30, 60)
  if (!allowed) {
    return Response.json({ error: 'Reaction limit reached.' }, { status: 429, headers: PRIVATE_NO_STORE })
  }

  const existing = await payload.find({
    collection: 'reactions',
    where: {
      and: [
        { reader: { equals: reader.id } },
        { article: { equals: articleID } },
      ],
    },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const priorReaction = existing.docs[0]
  if (priorReaction) {
    await payload.delete({
      collection: 'reactions',
      id: priorReaction.id,
      user: { id: reader.id, collection: 'readers' },
      overrideAccess: false,
    })
    if (priorReaction.kind === body.data.kind) {
      return Response.json({ status: 'removed' }, { headers: PRIVATE_NO_STORE })
    }
  }
  try {
    await payload.create({
      collection: 'reactions',
      data: { article: articleID, kind: body.data.kind, reader: reader.id },
      draft: false,
      user: { id: reader.id, collection: 'readers' },
      overrideAccess: false,
    })
  } catch {
    return Response.json({ error: 'Reaction could not be recorded.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }
  return Response.json({ status: 'recorded', kind: body.data.kind }, { headers: PRIVATE_NO_STORE })
}
