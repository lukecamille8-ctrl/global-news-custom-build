import { getPublishedArticles, getPublishedSections } from '../../lib/content'
import { NewsHome } from '../../components/NewsHome'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [articles, sections] = await Promise.all([getPublishedArticles('en'), getPublishedSections()])

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader locale="en" />
      <div id="main-content">
        <NewsHome articles={articles} sections={sections} locale="en" />
      </div>
      <SiteFooter locale="en" />
    </>
  )
}
