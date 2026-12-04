import { z } from 'zod'
import { getAuthenticatedReader, getPublicArticleID, PRIVATE_NO_STORE, isSameOriginMutation, readJSONBody } from '../../../../lib/http'
import { consumeRateLimit, getClientAddress } from '../../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

const bookmarkSchema = z.object({ articleID: z.string() }).strict()

export async function GET(request: Request) {
  const { payload, reader } = await getAuthenticatedReader(request)
  if (!reader) {
    return Response.json({ error: 'Sign in to view your saved stories.' }, { status: 401, headers: PRIVATE_NO_STORE })
  }
  const results = await payload.find({
    collection: 'bookmarks',
    where: { reader: { equals: reader.id } },
    sort: '-createdAt',
    depth: 2,
    limit: 100,
    user: { id: reader.id, collection: 'readers' },
    overrideAccess: false,
  })
  return Response.json({
    bookmarks: results.docs.flatMap((bookmark) => {
      if (typeof bookmark.article !== 'object' || !bookmark.article) return []
      return [{
        id: bookmark.id,
        articleID: bookmark.article.id,
        slug: bookmark.article.slug,
        language: bookmark.article.language,
        headline: bookmark.article.headline,
        publishedAt: bookmark.article.publishedAt ?? null,
      }]
    }),
  }, { headers: PRIVATE_NO_STORE })
}

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return Response.json({ error: 'Request origin was not accepted.' }, { status: 403, headers: PRIVATE_NO_STORE })
  }
  const body = bookmarkSchema.safeParse(await readJSONBody(request))
  const articleID = body.success ? getPublicArticleID(body.data.articleID) : null
  if (articleID === null) {
    return Response.json({ error: 'Provide a valid article identifier.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }
  const { payload, reader } = await getAuthenticatedReader(request)
  if (!reader) {
    return Response.json({ error: 'Sign in to save stories.' }, { status: 401, headers: PRIVATE_NO_STORE })
  }
  const allowed = await consumeRateLimit(payload, 'bookmark-mutation', getClientAddress(request.headers), 60, 60)
  if (!allowed) {
    return Response.json({ error: 'Bookmark limit reached.' }, { status: 429, headers: PRIVATE_NO_STORE })
  }

  const existing = await payload.find({
    collection: 'bookmarks',
    where: {
      and: [
        { reader: { equals: reader.id } },
        { article: { equals: articleID } },
      ],
    },
    limit: 1,
    depth: 0,
    user: { id: reader.id, collection: 'readers' },
    overrideAccess: false,
  })
  if (existing.totalDocs > 0) {
    return Response.json({ status: 'saved' }, { headers: PRIVATE_NO_STORE })
  }
  try {
    await payload.create({
      collection: 'bookmarks',
      data: { article: articleID, reader: reader.id },
      draft: false,
      user: { id: reader.id, collection: 'readers' },
      overrideAccess: false,
    })
  } catch {
    return Response.json({ error: 'The story could not be saved.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }
  return Response.json({ status: 'saved' }, { status: 201, headers: PRIVATE_NO_STORE })
}

export async function DELETE(request: Request) {
  if (!isSameOriginMutation(request)) {
    return Response.json({ error: 'Request origin was not accepted.' }, { status: 403, headers: PRIVATE_NO_STORE })
  }
  const body = bookmarkSchema.safeParse(await readJSONBody(request))
  const articleID = body.success ? getPublicArticleID(body.data.articleID) : null
  if (articleID === null) {
    return Response.json({ error: 'Provide a valid article identifier.' }, { status: 400, headers: PRIVATE_NO_STORE })
  }
  const { payload, reader } = await getAuthenticatedReader(request)
  if (!reader) {
    return Response.json({ error: 'Sign in to update saved stories.' }, { status: 401, headers: PRIVATE_NO_STORE })
  }
  const allowed = await consumeRateLimit(payload, 'bookmark-mutation', getClientAddress(request.headers), 60, 60)
  if (!allowed) {
    return Response.json({ error: 'Bookmark limit reached.' }, { status: 429, headers: PRIVATE_NO_STORE })
  }

  const existing = await payload.find({
    collection: 'bookmarks',
    where: {
      and: [
        { reader: { equals: reader.id } },
        { article: { equals: articleID } },
      ],
    },
    limit: 1,
    depth: 0,
    user: { id: reader.id, collection: 'readers' },
    overrideAccess: false,
  })
  const bookmark = existing.docs[0]
  if (bookmark) {
    await payload.delete({
      collection: 'bookmarks',
      id: bookmark.id,
      user: { id: reader.id, collection: 'readers' },
      overrideAccess: false,
    })
  }
  return Response.json({ status: 'removed' }, { headers: PRIVATE_NO_STORE })
}
