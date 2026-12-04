import type { MetadataRoute } from 'next'
import { getGeneralSitemapEntries } from '../lib/sitemap'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getGeneralSitemapEntries()
}
