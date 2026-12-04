import { cache } from 'react'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import { publicArticleWhere } from '../access/articles'
import type { Locale } from './locale'

const publicRead = {
  depth: 2,
  overrideAccess: false,
} as const

function articleQuery(locale: Locale, extra?: Where): Where {
  return {
    and: [
      publicArticleWhere(),
      { language: { equals: locale } },
      ...(extra ? [extra] : []),
    ],
  }
}

export const getPublishedArticles = cache(async (locale: Locale, limit = 12) => {
  const payload = await getPayload({ config })
  const articles = await payload.find({
    collection: 'articles',
    where: articleQuery(locale),
    sort: '-publishedAt',
    limit,
    ...publicRead,
  })
  return articles.docs
})

export const getPublishedArticle = cache(async (locale: Locale, slug: string) => {
  const payload = await getPayload({ config })
  const articles = await payload.find({
    collection: 'articles',
    where: articleQuery(locale, { slug: { equals: slug } }),
    sort: '-publishedAt',
    limit: 1,
    ...publicRead,
  })
  return articles.docs[0] ?? null
})

export const getPublishedSections = cache(async () => {
  const payload = await getPayload({ config })
  const sections = await payload.find({
    collection: 'sections',
    sort: 'sortOrder',
    limit: 1000,
    depth: 0,
    overrideAccess: false,
  })
  return sections.docs
})

export const getPublishedSection = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const sections = await payload.find({
    collection: 'sections',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  return sections.docs[0] ?? null
})

export const getArticlesInSection = cache(async (locale: Locale, sectionID: number, limit = 30) => {
  const payload = await getPayload({ config })
  const articles = await payload.find({
    collection: 'articles',
    where: articleQuery(locale, { sections: { contains: sectionID } }),
    sort: '-publishedAt',
    limit,
    ...publicRead,
  })
  return articles.docs
})

export const getPublicAuthor = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const authors = await payload.find({
    collection: 'authors',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return authors.docs[0] ?? null
})

export const getArticlesByAuthor = cache(async (locale: Locale, authorID: number, limit = 30) => {
  const payload = await getPayload({ config })
  const articles = await payload.find({
    collection: 'articles',
    where: articleQuery(locale, { author: { equals: authorID } }),
    sort: '-publishedAt',
    limit,
    ...publicRead,
  })
  return articles.docs
})

export const getTranslationLinks = cache(async (groupID: number, currentLocale: Locale) => {
  const payload = await getPayload({ config })
  const articles = await payload.find({
    collection: 'articles',
    where: {
      and: [
        publicArticleWhere(),
        { translationGroup: { equals: groupID } },
      ],
    },
    limit: 10,
    depth: 0,
    overrideAccess: false,
  })
  return articles.docs.filter((article) => article.language !== currentLocale)
})

export const getActivePollsForArticle = cache(async (articleID: number) => {
  const payload = await getPayload({ config })
  const polls = await payload.find({
    collection: 'polls',
    where: {
      and: [
        { article: { equals: articleID } },
        { isActive: { equals: true } },
        { closesAt: { greater_than: new Date().toISOString() } },
      ],
    },
    sort: 'closesAt',
    limit: 5,
    depth: 0,
    overrideAccess: false,
  })
  return polls.docs.map((poll) => ({
    id: poll.id,
    question: poll.question,
    closesAt: poll.closesAt,
    options: (poll.options ?? []).flatMap((option) =>
      option.id ? [{ id: option.id, label: option.label }] : [],
    ),
  }))
})
