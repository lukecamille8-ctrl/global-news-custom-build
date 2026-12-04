import { getServerEnv } from './env'

export const NEWS_SITEMAP_WINDOW_DAYS = 2
export const SITE_NAME = 'The World Desk'

export function getSiteURL(): URL {
  return new URL(getServerEnv().NEXT_PUBLIC_SITE_URL)
}

export function getNewsSitemapCutoff(now: Date): Date {
  return new Date(now.getTime() - NEWS_SITEMAP_WINDOW_DAYS * 24 * 60 * 60 * 1000)
}

