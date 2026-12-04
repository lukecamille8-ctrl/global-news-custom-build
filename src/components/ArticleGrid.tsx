import type { Article } from '../../payload-types'
import { ArticleCard } from './ArticleCard'
import type { Locale } from '../lib/locale'

export function ArticleGrid({ articles, locale }: { articles: Article[]; locale: Locale }) {
  if (articles.length === 0) {
    return <p className="empty-state">No stories have been published here yet.</p>
  }

  return (
    <div className="story-grid">
      {articles.map((article) => (
        <ArticleCard article={article} locale={locale} key={article.id} />
      ))}
    </div>
  )
}
