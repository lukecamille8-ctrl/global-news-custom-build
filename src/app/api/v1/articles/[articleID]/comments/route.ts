import { z } from 'zod'
import { getAuthenticatedReader, getPublicArticleID, PRIVATE_NO_STORE, isSameOriginMutation, readJSONBody } from '../../../../../../lib/http'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ articleID: string }> }
const commentSchema = z.object({ body: z.string().trim().min(3).max(2000) }).strict()

export async function GET(request: Request, { params }: RouteContext) {
  const { articleID: candidate } = await params
  const articleID = getPublicArticleID(candidate)
  if (articleID === null) {
    return Response.json({ error: 'Story not found.' }, { status: 404, headers: PRIVATE_NO_STORE })
  }
  const { payload } = await getAuthenticatedReader(request)
  const article = await payload.findByID({
    collection: 'articles',
    id: articleID,
    depth: 0,
    overrideAccess: true,
  }).catch(() => null)
  if (!article || article._status !== 'published' || article.editorialStatus === 'archived') {
    return Response.json({ error: 'Story not found.' }, { status: 404, headers: PRIVATE_NO_STORE })
  }
  const comments = await payload.find({
    collection: 'comments',
    where: {
      and: [
        { article: { equals: articleID } },
        { moderationStatus: { equals: 'approved' } },
      ],
    },
    sort: 'createdAt',
    depth: 1,
    limit: 100,
    overrideAccess: false,
  })
  return Response.json({
    comments: comments.docs.map((comment) => ({
      id: comment.id,
      body: comment.body,
      displayName: typeof comment.reader === 'object' ? comment.reader.displayName : 'Reader',
      createdAt: comment.createdAt,
    })),
  }, { headers: PRIVATE_NO_STORE })
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOriginMutation(request)) {
    return Response.json({ error: 'Request origin was not accepted.' }, { status: 403, headers: PRIVATE_NO_STORE })
  }
  const { articleID: candidate } = await params
  const articleID = getPublicArticleID(candidate)
  const body = commentSchema.safeParse(await readJSONBody(request))
  if (articleID === null || !body.success) {
    return Response.json({ error: 'Provide a story ID and a comment of 3 to 2,000 characters.' }, {
      status: 400,
      headers: PRIVATE_NO_STORE,
    })
  }
  const { payload, reader } = await getAuthenticatedReader(request)
  if (!reader) {
    return Response.json({ error: 'Sign in to leave a comment.' }, { status: 401, headers: PRIVATE_NO_STORE })
  }
  try {
    await payload.create({
      collection: 'comments',
      data: { article: articleID, body: body.data.body, reader: reader.id },
      draft: false,
      user: { id: reader.id, collection: 'readers' },
      overrideAccess: false,
    })
  } catch {
    return Response.json({ error: 'The comment could not be submitted.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }
  return Response.json({ status: 'pending-moderation' }, { status: 202, headers: PRIVATE_NO_STORE })
}
