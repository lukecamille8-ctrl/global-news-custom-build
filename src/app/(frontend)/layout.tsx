import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './site.css'
import { CookieConsent } from '../../components/CookieConsent'
import { AnalyticsTracker } from '../../components/AnalyticsTracker'

export const metadata: Metadata = {
  title: {
    default: 'The World Desk',
    template: '%s | The World Desk',
  },
  description: 'Independent reporting and context from around the world.',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<CookieConsent /><AnalyticsTracker /></body>
    </html>
  )
}
