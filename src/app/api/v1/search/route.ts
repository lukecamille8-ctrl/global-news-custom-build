import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import { publicArticleWhere } from '../../../../access/articles'
import { isSupportedLocale } from '../../../../lib/locale'
import { consumeRateLimit, getClientAddress } from '../../../../lib/rate-limit'
import { escapeSearchPattern, parseSearchQuery } from '../../../../lib/search'

export const dynamic = 'force-dynamic'

const noStore = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET(request: Request) {
  const url = new URL(request.url)
  const query = parseSearchQuery(url.searchParams.get('q') ?? '')
  const locale = url.searchParams.get('lang') ?? 'en'

  if (!query.success || !isSupportedLocale(locale)) {
    return Response.json({ error: 'Provide a search term of 2 to 100 characters and a supported language.' }, {
      status: 400,
      headers: noStore,
    })
  }

  const payload = await getPayload({ config })
  const allowed = await consumeRateLimit(payload, 'search', getClientAddress(request.headers), 30, 60)
  if (!allowed) {
    return Response.json({ error: 'Search limit reached. Try again in one minute.' }, {
      status: 429,
      headers: { ...noStore, 'Retry-After': '60' },
    })
  }

  const pattern = escapeSearchPattern(query.data)
  const conditions: Where[] = [
    publicArticleWhere(),
    { language: { equals: locale } },
    {
      or: [
        { headline: { like: pattern } },
        { standfirst: { like: pattern } },
        { summary: { like: pattern } },
      ],
    },
  ]
  const articles = await payload.find({
    collection: 'articles',
    where: { and: conditions },
    sort: '-publishedAt',
    depth: 1,
    limit: 20,
    overrideAccess: false,
  })

  return Response.json({
    results: articles.docs.map((article) => ({
      id: article.id,
      slug: article.slug,
      headline: article.headline,
      standfirst: article.standfirst ?? null,
      publishedAt: article.publishedAt ?? null,
      author: typeof article.author === 'object' ? article.author.name : null,
    })),
  }, { headers: noStore })
}
