import Image from 'next/image'
import Link from 'next/link'
import type { Article, Author, Media } from '../../payload-types'
import type { Locale } from '../lib/locale'

type ArticleCardProps = {
  article: Article
  locale: Locale
  featured?: boolean
}

export function ArticleCard({ article, locale, featured = false }: ArticleCardProps) {
  const author = typeof article.author === 'object' ? (article.author as Author) : null
  const media = typeof article.heroMedia === 'object' && article.heroMedia ? (article.heroMedia as Media) : null
  const imageURL = media?.isPublic ? media.sizes?.card?.url ?? media.url : null

  return (
    <article className={`story-card${featured ? ' story-card--featured' : ''}`}>
      {imageURL && media ? (
        <Link className="story-card__image" href={`/${locale}/${article.slug}`} tabIndex={-1} aria-hidden="true">
          <Image
            src={imageURL}
            alt=""
            width={media.sizes?.card?.width ?? media.width ?? 1200}
            height={media.sizes?.card?.height ?? media.height ?? 800}
            sizes={featured ? '(max-width: 700px) 100vw, 66vw' : '(max-width: 700px) 100vw, 33vw'}
            priority={featured}
          />
        </Link>
      ) : null}
      <div className="story-card__content">
        <p className="story-kicker">{article.language.toUpperCase()}</p>
        <h2>
          <Link href={`/${locale}/${article.slug}`}>{article.headline}</Link>
        </h2>
        {article.standfirst ? <p className="story-card__standfirst">{article.standfirst}</p> : null}
        <p className="story-byline">
          {author ? `By ${author.name}` : 'The World Desk'}
          {article.publishedAt ? ` · ${new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(article.publishedAt))}` : ''}
        </p>
      </div>
    </article>
  )
}
