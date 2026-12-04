import { APIError, type CollectionConfig } from 'payload'
import {
  articleCreateAccess,
  articleDeleteAccess,
  articleReadAccess,
  articleUpdateAccess,
  canEditCorrectionHistory,
  hasValidCorrectionAppend,
} from '../access/articles'
import { canPublish, getStaffIdentity, hasMinimumRole } from '../access/staff'

const languages = [
  { label: 'English', value: 'en' },
  { label: 'French', value: 'fr' },
  { label: 'Spanish', value: 'es' },
]

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'headline',
    defaultColumns: ['headline', 'language', 'editorialStatus', 'updatedAt'],
    group: 'Editorial',
    preview: (doc) => {
      const slug = typeof doc.slug === 'string' ? doc.slug : ''
      const language = typeof doc.language === 'string' ? doc.language : 'en'
      return `/${language}/${slug}`
    },
  },
  access: {
    read: ({ req }) => articleReadAccess(req.user),
    create: ({ req }) => articleCreateAccess(req.user),
    update: ({ req }) => articleUpdateAccess(req.user),
    delete: () => articleDeleteAccess(),
  },
  indexes: [{ fields: ['language', 'slug'], unique: true }],
  hooks: {
    beforeChange: [
      ({ data, operation, originalDoc, req }) => {
        const staff = getStaffIdentity(req.user)
        if (!staff) throw new APIError('A newsroom account is required to edit articles.', 403)

        const status = data._status ?? originalDoc?._status ?? 'draft'
        const editorialStatus = data.editorialStatus ?? originalDoc?.editorialStatus ?? 'draft'
        if (!canPublish(staff.role) && (status === 'published' || editorialStatus === 'archived' || originalDoc?._status === 'published')) {
          throw new APIError('Only editors and above may publish, archive, or revise a published article.', 403)
        }

        if (operation === 'update' && originalDoc?._status === 'published') {
          if (Array.isArray(data.correctionHistory)) {
            const appendedCorrection = data.correctionHistory[originalDoc.correctionHistory?.length ?? 0]
            if (appendedCorrection && typeof appendedCorrection === 'object') {
              appendedCorrection.correctedBy = staff.id
              appendedCorrection.correctedAt = new Date().toISOString()
            }
          }
          if (
            !canEditCorrectionHistory(staff.role) ||
            !hasValidCorrectionAppend(originalDoc.correctionHistory, data.correctionHistory, staff.id)
          ) {
            throw new APIError('Published article updates require an editor-authored correction note.', 400)
          }
        }

        if (operation === 'create') data.createdBy = staff.id
        if (editorialStatus === 'archived') data._status = 'draft'

        const now = new Date().toISOString()
        data.lastUpdatedAt = now
        if (status === 'published' && !originalDoc?.publishedAt) data.publishedAt = now
        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, previousDoc, req }) => {
        if (doc._status !== 'published' || doc.editorialStatus === 'archived') return doc
        if (
          operation === 'update' &&
          previousDoc?._status === 'published' &&
          previousDoc?.updatedAt === doc.updatedAt
        ) {
          return doc
        }

        const locale = String(doc.language)
        const paths = new Set([`/${locale}`, `/${locale}/${doc.slug}`, '/sitemap.xml', '/news-sitemap.xml'])
        if (typeof doc.author === 'number' || typeof doc.author === 'string') {
          const author = await req.payload.findByID({
            collection: 'authors',
            id: doc.author,
            depth: 0,
            overrideAccess: true,
          })
          paths.add(`/${locale}/authors/${author.slug}`)
        } else if (doc.author && typeof doc.author === 'object') {
          paths.add(`/${locale}/authors/${doc.author.slug}`)
        }
        for (const sectionValue of doc.sections ?? []) {
          const sectionID = typeof sectionValue === 'object' ? sectionValue.id : sectionValue
          const section = await req.payload.findByID({
            collection: 'sections',
            id: sectionID,
            depth: 0,
            overrideAccess: true,
          })
          paths.add(`/${locale}/sections/${section.slug}`)
        }

        const eventKey = `article:${doc.id}:published:${doc.updatedAt}`
        const prior = await req.payload.find({
          collection: 'publish-events',
          where: { eventKey: { equals: eventKey } },
          depth: 0,
          limit: 1,
          overrideAccess: true,
          req,
        })
        if (prior.totalDocs > 0) return doc

        const event = await req.payload.create({
          collection: 'publish-events',
          data: {
            eventKey,
            articleID: Number(doc.id),
            paths: [...paths],
            status: 'pending',
            attempts: 0,
          },
          overrideAccess: true,
          req,
        })
        await req.payload.jobs.queue({
          task: 'process-publish-event',
          input: { eventID: Number(event.id) },
          overrideAccess: true,
          req,
        })
        return doc
      },
    ],
  },
  versions: {
    drafts: {
      autosave: true,
      schedulePublish: true,
      validate: true,
    },
    maxPerDoc: 100,
  },
  fields: [
    {
      name: 'headline',
      type: 'text',
      required: true,
      maxLength: 180,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      maxLength: 180,
      admin: { position: 'sidebar' },
    },
    {
      name: 'language',
      type: 'select',
      required: true,
      defaultValue: 'en',
      options: languages,
      admin: { position: 'sidebar' },
    },
    {
      name: 'translationGroup',
      type: 'relationship',
      relationTo: 'translation-groups',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'editorialStatus',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'In review', value: 'in_review' },
        { label: 'Archived', value: 'archived' },
      ],
      access: {
        update: ({ req }) => hasMinimumRole(getStaffIdentity(req.user)?.role, 'editor'),
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'standfirst',
      type: 'textarea',
      maxLength: 280,
    },
    {
      name: 'summary',
      type: 'textarea',
      maxLength: 600,
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      maxLength: 100000,
      admin: { description: 'Plain text only. Imported or pasted HTML is not rendered as markup.' },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      required: true,
    },
    {
      name: 'desk',
      type: 'relationship',
      relationTo: 'desks',
      required: true,
    },
    {
      name: 'sections',
      type: 'relationship',
      relationTo: 'sections',
      hasMany: true,
      required: true,
      minRows: 1,
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'heroMedia',
      type: 'relationship',
      relationTo: 'media',
    },
    {
      name: 'heroCaption',
      type: 'text',
      maxLength: 300,
    },
    {
      name: 'heroCredit',
      type: 'text',
      maxLength: 160,
    },
    {
      name: 'polls',
      type: 'relationship',
      relationTo: 'polls',
      hasMany: true,
    },
    {
      name: 'sourceNotes',
      type: 'array',
      fields: [
        { name: 'sourceName', type: 'text', required: true, maxLength: 160 },
        { name: 'sourceURL', type: 'text' },
        { name: 'note', type: 'textarea', maxLength: 1000 },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'title', type: 'text', maxLength: 70 },
        { name: 'description', type: 'textarea', maxLength: 180 },
        { name: 'canonicalURL', type: 'text' },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'lastUpdatedAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { hidden: true },
      access: {
        update: () => false,
      },
    },
    {
      name: 'correctionHistory',
      type: 'array',
      admin: {
        description: 'Published article edits must append an auditable correction note.',
      },
      access: {
        create: ({ req }) => canEditCorrectionHistory(getStaffIdentity(req.user)?.role),
        update: ({ req }) => canEditCorrectionHistory(getStaffIdentity(req.user)?.role),
      },
      fields: [
        { name: 'note', type: 'textarea', required: true, maxLength: 1000 },
        {
          name: 'correctedAt',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString(),
        },
        {
          name: 'correctedBy',
          type: 'relationship',
          relationTo: 'users',
          required: true,
        },
      ],
    },
  ],
}
