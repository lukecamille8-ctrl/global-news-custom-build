import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArticleGrid } from '../../../../../components/ArticleGrid'
import { SiteFooter } from '../../../../../components/SiteFooter'
import { SiteHeader } from '../../../../../components/SiteHeader'
import { getArticlesInSection, getPublishedSection } from '../../../../../lib/content'
import { isSupportedLocale } from '../../../../../lib/locale'

export const revalidate = 60

type SectionPageProps = {
  params: Promise<{ locale: string; slug: string }>
}

async function loadSection({ params }: SectionPageProps) {
  const { locale: candidate, slug } = await params
  if (!isSupportedLocale(candidate)) return { locale: null, section: null, articles: [] }
  const section = await getPublishedSection(slug)
  if (!section) return { locale: candidate, section: null, articles: [] }
  const articles = await getArticlesInSection(candidate, section.id)
  return { locale: candidate, section, articles }
}

export async function generateMetadata(props: SectionPageProps): Promise<Metadata> {
  const { section } = await loadSection(props)
  return section ? { title: section.name, description: section.description ?? undefined } : {}
}

export default async function SectionPage(props: SectionPageProps) {
  const { locale, section, articles } = await loadSection(props)
  if (!locale || !section) notFound()

  return (
    <>
      <SiteHeader locale={locale} />
      <main className="listing-shell" lang={locale}>
        <p className="eyebrow">Section</p>
        <h1>{section.name}</h1>
        {section.description ? <p className="section-intro">{section.description}</p> : null}
        <ArticleGrid articles={articles} locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
