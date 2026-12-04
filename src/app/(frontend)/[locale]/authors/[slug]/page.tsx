import { notFound } from 'next/navigation'
import Image from 'next/image'
import type { Metadata } from 'next'
import type { Media } from '../../../../../../payload-types'
import { ArticleGrid } from '../../../../../components/ArticleGrid'
import { SiteFooter } from '../../../../../components/SiteFooter'
import { SiteHeader } from '../../../../../components/SiteHeader'
import { getArticlesByAuthor, getPublicAuthor } from '../../../../../lib/content'
import { isSupportedLocale } from '../../../../../lib/locale'

export const revalidate = 60

type AuthorPageProps = {
  params: Promise<{ locale: string; slug: string }>
}

async function loadAuthor({ params }: AuthorPageProps) {
  const { locale: candidate, slug } = await params
  if (!isSupportedLocale(candidate)) return { locale: null, author: null, articles: [] }
  const author = await getPublicAuthor(slug)
  if (!author) return { locale: candidate, author: null, articles: [] }
  const articles = await getArticlesByAuthor(candidate, author.id)
  return { locale: candidate, author, articles }
}

export async function generateMetadata(props: AuthorPageProps): Promise<Metadata> {
  const { author } = await loadAuthor(props)
  return author ? { title: author.name, description: author.bio ?? undefined } : {}
}

export default async function AuthorPage(props: AuthorPageProps) {
  const { locale, author, articles } = await loadAuthor(props)
  if (!locale || !author) notFound()
  const avatar = typeof author.avatar === 'object' && author.avatar ? (author.avatar as Media) : null

  return (
    <>
      <SiteHeader locale={locale} />
      <main className="listing-shell author-page">
        {avatar?.isPublic && avatar.url ? (
          <Image
            className="author-avatar"
            src={avatar.url}
            alt=""
            width={avatar.width ?? 160}
            height={avatar.height ?? 160}
          />
        ) : null}
        <p className="eyebrow">Correspondent</p>
        <h1>{author.name}</h1>
        {author.jobTitle ? <p className="author-job-title">{author.jobTitle}</p> : null}
        {author.bio ? <p className="section-intro">{author.bio}</p> : null}
        <h2>Latest reporting</h2>
        <ArticleGrid articles={articles} locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
