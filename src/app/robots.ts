import type { MetadataRoute } from 'next'
import { getSiteURL } from '../lib/seo'
import { SUPPORTED_LOCALES } from '../lib/locale'

export default function robots(): MetadataRoute.Robots {
  const siteURL = getSiteURL()
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', ...SUPPORTED_LOCALES.map((l) => `/${l}/search`)],
    },
    sitemap: new URL('/sitemap.xml', siteURL).href,
  }
}
