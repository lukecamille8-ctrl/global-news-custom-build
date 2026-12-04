import Image from 'next/image'
import Link from 'next/link'
import { ThemeToggle } from './ThemeToggle'
import { A11yToolbar } from './A11yToolbar'
import { localeName, SUPPORTED_LOCALES, type Locale } from '../lib/locale'

const categories = [
  { name: 'World', subs: ['Africa', 'Asia', 'Europe', 'Americas'] },
  { name: 'Politics', subs: ['Elections', 'Policy', 'Government'] },
  { name: 'Business', subs: ['Markets', 'Economy', 'Companies'] },
  { name: 'Technology', subs: ['AI', 'Gadgets', 'Software'] },
  { name: 'Science', subs: ['Space', 'Environment', 'Health'] },
  { name: 'Culture', subs: ['Arts', 'Books', 'Music'] },
  { name: 'Sports', subs: ['Football', 'Basketball', 'Olympics'] },
  { name: 'Entertainment', subs: ['TV', 'Movies', 'Celebrities'] },
  { name: 'Health', subs: ['Medicine', 'Wellness', 'Nutrition'] },
  { name: 'Climate', subs: ['Energy', 'Sustainability'] },
  { name: 'Opinion', subs: ['Editorials', 'Columns'] },
  { name: 'Video', subs: ['Documentaries', 'Shorts'] },
  { name: 'Podcasts', subs: ['Interviews', 'Analysis'] },
  { name: 'Newsletters', subs: ['Daily', 'Weekly'] },
  { name: 'Explainers', subs: ['Guides', 'FAQs'] },
  { name: 'Investigations', subs: ['Reports', 'Documents'] },
]

export function SiteHeader({ locale }: { locale: Locale }) {
  return (
    <header className="masthead">
      <Link className="wordmark" href={`/${locale}`} aria-label="The World Desk home">
        <Image src="/logo.svg" alt="The World Desk" width={200} height={40} priority />
      </Link>
      <nav aria-label="Main navigation" className="category-nav">
        {categories.map((c) => (
          <div key={c.name} className="category">
            <Link href={`/${locale}/sections/${c.name.toLowerCase()}`}>{c.name}</Link>
            <ul className="submenu">
              {c.subs.map((s) => (
                <li key={s}>
                  <Link href={`/${locale}/sections/${s.toLowerCase()}`}>{s}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <A11yToolbar />
        <ThemeToggle />
        <Link href={`/${locale}/search`}>Search</Link>
        <Link href={`/${locale}/account`}>My account</Link>
        <Link href="/admin">Newsroom</Link>
      </nav>
      <nav className="language-nav" aria-label="Edition">
        {SUPPORTED_LOCALES.map((edition) => (
          <Link
            aria-current={edition === locale ? 'page' : undefined}
            href={`/${edition}`}
            key={edition}
            lang={edition}
          >
            {localeName(edition)}
          </Link>
        ))}
      </nav>
    </header>
  )
}
