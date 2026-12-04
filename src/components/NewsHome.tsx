import Link from 'next/link'
import type { Article, Section } from '../../payload-types'
import { ArticleCard } from './ArticleCard'
import { ArticleCarousel } from './ArticleCarousel'
import type { Locale } from '../lib/locale'
import { ArticleGrid } from './ArticleGrid'

export function NewsHome({
  articles,
  sections,
  locale,
}: {
  articles: Article[]
  sections: Section[]
  locale: Locale
}) {
  const [lead, ...latest] = articles

  return (
    <main className="site-shell">
      <ArticleCarousel articles={articles} locale={locale} />
      <section className="lead-section" aria-labelledby="latest-heading">
        <div className="section-heading">
          <p className="eyebrow">Independent journalism, worldwide</p>
          <h1 id="latest-heading">The world, with context.</h1>
          <p className="section-intro">Reporting and perspective from correspondents across the globe.</p>
        </div>
        {lead ? (
          <div className="lead-story">
            <ArticleCard article={lead} locale={locale} featured />
          </div>
        ) : (
          <div className="empty-lead">
            <p className="eyebrow">A publication in progress</p>
            <p>Our newsroom is getting ready. Published reporting will appear here.</p>
          </div>
        )}
      </section>

      <section className="latest-section" aria-labelledby="more-stories-heading">
        <div className="section-heading section-heading--row">
          <h2 id="more-stories-heading">Latest reporting</h2>
          <Link href={`/${locale}/search`}>Search stories</Link>
        </div>
        <ArticleGrid articles={latest} locale={locale} />
      </section>

      {sections.length > 0 ? (
        <nav className="section-nav" aria-label="News sections">
          <h2>Explore our coverage</h2>
          <ul>
            {sections.map((section) => (
              <li key={section.id}>
                <Link href={`/${locale}/sections/${section.slug}`}>{section.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </main>
  )
}
