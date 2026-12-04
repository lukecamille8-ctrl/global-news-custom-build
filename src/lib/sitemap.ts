import { getPayload } from 'payload'
import config from '@payload-config'
import type { Locale } from './locale'
import { getNewsSitemapCutoff, getSiteURL } from './seo'
import { getPublishedSections } from './content'

const locales: Locale[] = ['en', 'fr', 'es']

export async function getGeneralSitemapEntries(now = new Date()) {
  const siteURL = getSiteURL()
  const payload = await getPayload({ config })
  const articleResult = await payload.find({
    collection: 'articles',
    where: {
      and: [
        { _status: { equals: 'published' } },
        { editorialStatus: { not_equals: 'archived' } },
      ],
    },
    sort: '-lastUpdatedAt',
    limit: 50000,
    depth: 0,
    overrideAccess: false,
  })
  const sections = await getPublishedSections()
  const authors = await payload.find({
    collection: 'authors',
    sort: 'name',
    limit: 50000,
    depth: 0,
    overrideAccess: false,
  })
  const articleEntries = articleResult.docs.flatMap((article) => {
    const url = new URL(`/${article.language}/${article.slug}`, siteURL)
    if (article.seo?.canonicalURL) {
      try {
        const canonical = new URL(article.seo.canonicalURL)
        if (canonical.protocol === 'https:' || canonical.protocol === 'http:') url.href = canonical.href
      } catch {
        // Invalid canonical values are ignored so a public URL can still appear in the sitemap.
      }
    }
    return [{
      url: url.href,
      lastModified: article.lastUpdatedAt ? new Date(article.lastUpdatedAt) : new Date(article.updatedAt),
    }]
  })
  const sectionEntries = sections.flatMap((section) =>
    locales.map((locale) => ({
      url: new URL(`/${locale}/sections/${section.slug}`, siteURL).href,
      lastModified: new Date(section.updatedAt),
    })),
  )
  const authorEntries = authors.docs.flatMap((author) =>
    locales.map((locale) => ({
      url: new URL(`/${locale}/authors/${author.slug}`, siteURL).href,
      lastModified: new Date(author.updatedAt),
    })),
  )

  return [
    { url: new URL('/', siteURL).href, lastModified: now },
    ...locales.map((locale) => ({ url: new URL(`/${locale}`, siteURL).href, lastModified: now })),
    ...sectionEntries,
    ...authorEntries,
    ...articleEntries,
  ]
}

export async function getNewsSitemapEntries(now = new Date()) {
  const siteURL = getSiteURL()
  const payload = await getPayload({ config })
  const articles = await payload.find({
    collection: 'articles',
    where: {
      and: [
        { _status: { equals: 'published' } },
        { editorialStatus: { not_equals: 'archived' } },
        { publishedAt: { greater_than_equal: getNewsSitemapCutoff(now).toISOString() } },
      ],
    },
    sort: '-publishedAt',
    limit: 1000,
    depth: 0,
    overrideAccess: false,
  })

  return articles.docs.map((article) => ({
    url: new URL(`/${article.language}/${article.slug}`, siteURL).href,
    publishedAt: new Date(article.publishedAt ?? article.createdAt),
    language: article.language,
    title: article.seo?.title || article.headline,
  }))
}
