import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { SearchPanel } from '@/components/SearchPanel'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { isSupportedLocale } from '@/lib/locale'

export const dynamic = 'force-dynamic'

type SearchPageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: SearchPageProps): Promise<Metadata> {
  const { locale } = await params
  return isSupportedLocale(locale) ? { title: 'Search', robots: { index: false, follow: true } } : {}
}

export default async function SearchPage({ params }: SearchPageProps) {
  const { locale: candidate } = await params
  if (!isSupportedLocale(candidate)) notFound()

  return (
    <>
      <SiteHeader locale={candidate} />
      <main className="listing-shell" lang={candidate}>
        <SearchPanel locale={candidate} />
      </main>
      <SiteFooter locale={candidate} />
    </>
  )
}
