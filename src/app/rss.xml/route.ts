import { getPublishedArticles } from '../../lib/content'

export async function GET() {
  const articles = await getPublishedArticles('en', 20)
  const items = articles.map((a) => `<item><title>${escapeXml(a.headline)}</title><link>/en/${a.slug}</link><description>${escapeXml(a.standfirst ?? '')}</description></item>`).join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>The World Desk</title><link>/</link><description>News</description>${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml' } })
}

function escapeXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
