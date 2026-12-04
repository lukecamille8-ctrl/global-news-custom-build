import type { MetadataRoute } from 'next'
import { getSiteURL } from '../lib/seo'

export default function robots(): MetadataRoute.Robots {
  const siteURL = getSiteURL()
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/en/search', '/fr/search', '/es/search'],
    },
    sitemap: new URL('/sitemap.xml', siteURL).href,
  }
}
