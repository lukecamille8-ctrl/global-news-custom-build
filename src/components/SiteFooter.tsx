import type { Locale } from '../lib/locale'
import { NewsletterSignup } from './NewsletterSignup'
import { localeName } from '../lib/locale'

export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="site-footer">
      <NewsletterSignup />
      <span>THE WORLD DESK</span>
      <span>{localeName(locale)} edition · Built for readers everywhere.</span>
    </footer>
  )
}
