import payload from 'payload'
import config from '../payload.config'

async function main() {
  await payload.init({ config })
  const ts = Date.now()
  const desk = await payload.create({ collection: 'desks', data: { name: 'News', slug: `news-desk-${ts}` }, overrideAccess: true })
  const section = await payload.create({ collection: 'sections', data: { name: 'World', slug: `world-section-${ts}` }, overrideAccess: true })
  const author = await payload.create({ collection: 'authors', data: { name: 'Staff Reporter', slug: `staff-reporter-${ts}` }, overrideAccess: true })
  const tg = await payload.create({ collection: 'translation-groups', data: { groupKey: `seed-article-${ts}` }, overrideAccess: true })
  const users = await payload.find({ collection: 'users', limit: 1, overrideAccess: true })
  let adminUser = users.docs[0]
  if (!adminUser) {
    adminUser = await payload.create({ collection: 'users', data: { name: 'Admin', email: 'admin@example.com', password: 'ChangeMe123!', role: 'administrator' }, overrideAccess: true })
  }
  await payload.create({
    collection: 'articles',
    data: {
      headline: 'Welcome to Global News',
      slug: 'welcome-to-global-news',
      language: 'en',
      translationGroup: tg.id,
      editorialStatus: 'draft',
      body: 'This is a seeded article.',
      author: author.id,
      desk: desk.id,
      sections: [section.id],
      _status: 'published',
    },
    overrideAccess: true,
    user: adminUser,
  })
  console.log('seeded')
  process.exit(0)
}
main().catch((e) => { console.error(JSON.stringify(e, null, 2)); process.exit(1) })
