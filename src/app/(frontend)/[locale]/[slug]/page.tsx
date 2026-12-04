import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPublishedArticle, getTranslationLinks, getActivePollsForArticle, getArticlesInSection } from '../../../../lib/content'
import { isSupportedLocale, localeName } from '../../../../lib/locale'
import { getServerEnv } from '../../../../lib/env'
import { SiteFooter } from '../../../../components/SiteFooter'
import { SiteHeader } from '../../../../components/SiteHeader'
import type { Author, Media, TranslationGroup } from '../../../../../payload-types'
import { SITE_NAME } from '../../../../lib/seo'
import { ArticleEngagement } from '../../../../components/ArticleEngagement'

export const revalidate = 60

type ArticlePageProps = {
  params: Promise<{ locale: string; slug: string }>
}

function getArticleURL(canonicalURL: string | null | undefined, fallback: URL): URL {
  if (!canonicalURL) return fallback
  try {
    const parsed = new URL(canonicalURL)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed
  } catch {
    return fallback
  }
  return fallback
}

async function loadArticle(params: ArticlePageProps['params']) {
  const { locale: candidate, slug } = await params
  if (!isSupportedLocale(candidate)) return { locale: null, article: null }
  const article = await getPublishedArticle(candidate, slug)
  return { locale: candidate, article }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { locale, article } = await loadArticle(params)
  if (!locale || !article) return {}

  const siteURL = getServerEnv().NEXT_PUBLIC_SITE_URL
  const fallbackCanonical = new URL(`/${locale}/${article.slug}`, siteURL)
  const canonical = getArticleURL(article.seo?.canonicalURL, fallbackCanonical)
  const group = typeof article.translationGroup === 'object'
    ? (article.translationGroup as TranslationGroup)
    : null
  const translations = group ? await getTranslationLinks(group.id, locale) : []
  const alternateLanguages = Object.fromEntries(
    translations.map((translation) => [
      translation.language,
      new URL(`/${translation.language}/${translation.slug}`, siteURL).toString(),
    ]),
  )
  const media = typeof article.heroMedia === 'object' && article.heroMedia
    ? (article.heroMedia as Media)
    : null
  const description = article.seo?.description || article.summary || article.standfirst || undefined

  return {
    title: article.seo?.title || article.headline,
    description,
    alternates: {
      canonical: canonical.toString(),
      languages: alternateLanguages,
    },
    openGraph: {
      type: 'article',
      title: article.seo?.title || article.headline,
      description,
      url: canonical.toString(),
      locale,
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.lastUpdatedAt ?? undefined,
      images: media?.isPublic && media.url ? [new URL(media.url, siteURL).toString()] : undefined,
    },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { locale, article } = await loadArticle(params)
  if (!locale || !article) notFound()

  const siteURL = getServerEnv().NEXT_PUBLIC_SITE_URL
  const author = typeof article.author === 'object' ? (article.author as Author) : null
  const media = typeof article.heroMedia === 'object' && article.heroMedia
    ? (article.heroMedia as Media)
    : null
  const group = typeof article.translationGroup === 'object'
    ? (article.translationGroup as TranslationGroup)
    : null
  const translations = group ? await getTranslationLinks(group.id, locale) : []
  const polls = await getActivePollsForArticle(article.id)
  const sectionID = Array.isArray(article.sections) && article.sections.length
    ? (typeof article.sections[0] === 'object' ? article.sections[0].id : article.sections[0])
    : null
  const related = sectionID ? (await getArticlesInSection(locale, Number(sectionID))).filter((a) => a.id !== article.id).slice(0, 4) : []
  const readingMinutes = Math.max(1, Math.ceil(article.body.trim().split(/\s+/).length / 200))
  const articleUrl = new URL(`/${locale}/${article.slug}`, siteURL).toString()
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.headline,
    description: article.seo?.description || article.summary || article.standfirst || undefined,
    datePublished: article.publishedAt || undefined,
    dateModified: article.lastUpdatedAt || undefined,
    inLanguage: locale,
    mainEntityOfPage: new URL(`/${locale}/${article.slug}`, siteURL).toString(),
    author: author ? { '@type': 'Person', name: author.name } : { '@type': 'Organization', name: SITE_NAME },
    image: media?.isPublic && media.url ? new URL(media.url, siteURL).toString() : undefined,
  }
  const jsonLD = JSON.stringify(structuredData).replace(/</g, '\\u003c')

  return (
    <>
      <SiteHeader locale={locale} />
      <main className="article-shell" lang={locale}>
        <article className="article">
          <p className="eyebrow">{localeName(locale)} edition</p>
          <h1>{article.headline}</h1>
          {article.standfirst ? <p className="article-deck">{article.standfirst}</p> : null}
          <div className="article-byline">
            {author ? (
              <Link href={`/${locale}/authors/${author.slug}`}>By {author.name}</Link>
            ) : (
              <span>By The World Desk</span>
            )}
            {article.publishedAt ? (
              <time dateTime={article.publishedAt}>
                {new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(article.publishedAt))}
              </time>
            ) : null}
             {article.lastUpdatedAt && article.lastUpdatedAt !== article.publishedAt ? (
              <span>Updated {new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(article.lastUpdatedAt))}</span>
            ) : null}
            <span>{readingMinutes} min read</span>
          </div>
          {media?.isPublic && media.url ? (
            <figure className="article-hero">
              <Image
                src={media.sizes?.card?.url ?? media.url}
                alt={media.alt}
                width={media.sizes?.card?.width ?? media.width ?? 1600}
                height={media.sizes?.card?.height ?? media.height ?? 900}
                sizes="(max-width: 800px) 100vw, 72rem"
                priority
              />
              {article.heroCaption || article.heroCredit ? (
                <figcaption>
                  {article.heroCaption}
                  {article.heroCredit ? ` Photo: ${article.heroCredit}` : ''}
                </figcaption>
              ) : null}
            </figure>
          ) : null}
          <div className="article-body">
            {article.body.split(/\n{2,}/).filter(Boolean).map((paragraph, index) => (
              <p key={`${article.id}-paragraph-${index}`}>{paragraph}</p>
            ))}
          </div>
          <div className="share-options" aria-label="Share this article">
            <span>Share:</span>
            <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(article.headline)}`} target="_blank" rel="noopener noreferrer">X</a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href={`mailto:?subject=${encodeURIComponent(article.headline)}&body=${encodeURIComponent(articleUrl)}`}>Email</a>
          </div>
          {article.correctionHistory?.length ? (
            <aside className="correction-note" aria-labelledby="correction-title">
              <h2 id="correction-title">Corrections</h2>
              <ul>
                {article.correctionHistory.map((correction) => (
                  <li key={correction.id ?? correction.correctedAt}>
                    <time dateTime={correction.correctedAt}>
                      {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(correction.correctedAt))}
                    </time>
                    {' '}{correction.note}
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
          {translations.length ? (
            <nav className="translation-nav" aria-label="Available translations">
              <h2>Read this story in</h2>
              {translations.map((translation) => (
                <Link
                  href={`/${translation.language}/${translation.slug}`}
                  hrefLang={translation.language}
                  key={translation.id}
                  lang={translation.language}
                >
                  {localeName(translation.language)}
                </Link>
              ))}
            </nav>
          ) : null}
          {related.length ? (
            <section className="related-stories" aria-labelledby="related-heading">
              <h2 id="related-heading">Related stories</h2>
              <ul>
                {related.map((r) => (
                  <li key={r.id}>
                    <Link href={`/${locale}/${r.slug}`}>{r.headline}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: new URL(`/${locale}`, siteURL).toString() }, { '@type': 'ListItem', position: 2, name: article.headline, item: new URL(`/${locale}/${article.slug}`, siteURL).toString() }] }) }} />
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
