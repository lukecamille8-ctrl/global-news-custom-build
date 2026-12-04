import { describe, expect, it } from 'vitest'
import { getNewsSitemapCutoff, SITE_NAME } from './seo'

describe('sitemap eligibility windows', () => {
  it('limits news sitemap eligibility to the most recent 48 hours', () => {
    const now = new Date('2026-12-04T00:00:00.000Z')
    expect(getNewsSitemapCutoff(now).toISOString()).toBe('2026-12-02T00:00:00.000Z')
  })

  it('uses the publication name for structured metadata', () => {
    expect(SITE_NAME).toBe('The World Desk')
  })
})
