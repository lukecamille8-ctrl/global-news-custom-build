import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { BookmarkList } from '@/components/BookmarkList'
import { EmailAlerts } from '@/components/EmailAlerts'
import { SavedSearches } from '@/components/SavedSearches'
import { ReaderPanel } from '@/components/ReaderPanel'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { isSupportedLocale } from '@/lib/locale'

export const dynamic = 'force-dynamic'

type AccountPageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: AccountPageProps): Promise<Metadata> {
  const { locale } = await params
  return isSupportedLocale(locale) ? { title: 'Reader account', robots: { index: false, follow: false } } : {}
}

export default async function AccountPage({ params }: AccountPageProps) {
  const { locale } = await params
  if (!isSupportedLocale(locale)) notFound()

  return (
    <>
      <SiteHeader locale={locale} />
      <main className="listing-shell" lang={locale}>
        <ReaderPanel locale={locale} />
        <EmailAlerts />
        <SavedSearches />
        <BookmarkList locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
