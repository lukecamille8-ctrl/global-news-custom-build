import { getNewsSitemapEntries } from '../../lib/sitemap'
import { SITE_NAME } from '../../lib/seo'

export const dynamic = 'force-dynamic'

function xml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  })[character]!)
}

export async function GET() {
  const entries = await getNewsSitemapEntries()
  const body = entries.map((entry) => `
  <url>
    <loc>${xml(entry.url)}</loc>
    <news:news>
      <news:publication>
        <news:name>${xml(SITE_NAME)}</news:name>
        <news:language>${xml(entry.language)}</news:language>
      </news:publication>
      <news:publication_date>${entry.publishedAt.toISOString()}</news:publication_date>
      <news:title>${xml(entry.title)}</news:title>
    </news:news>
  </url>`).join('')

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${body}</urlset>`,
    {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=900',
      },
    },
  )
}
