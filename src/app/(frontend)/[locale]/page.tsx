import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { NewsHome } from '../../../components/NewsHome'
import { SiteFooter } from '../../../components/SiteFooter'
import { SiteHeader } from '../../../components/SiteHeader'
import { getPublishedArticles, getPublishedSections } from '../../../lib/content'
import { isSupportedLocale, localeName } from '../../../lib/locale'
import { getServerEnv } from '../../../lib/env'

export const revalidate = 60

type LocalePageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isSupportedLocale(locale)) return {}
  const siteURL = getServerEnv().NEXT_PUBLIC_SITE_URL
  return {
    title: `${localeName(locale)} edition`,
    alternates: {
      canonical: new URL(`/${locale}`, siteURL).toString(),
      languages: {
        en: new URL('/en', siteURL).toString(),
        fr: new URL('/fr', siteURL).toString(),
        es: new URL('/es', siteURL).toString(),
      },
    },
  }
}

export default async function LocaleHomePage({ params }: LocalePageProps) {
  const { locale: candidate } = await params
  if (!isSupportedLocale(candidate)) notFound()
  const locale = candidate
  const [articles, sections] = await Promise.all([getPublishedArticles(locale), getPublishedSections()])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader locale={locale} />
      <div id="main-content">
        <NewsHome articles={articles} sections={sections} locale={locale} />
      </div>
      <SiteFooter locale={locale} />
    </>
  )
}
