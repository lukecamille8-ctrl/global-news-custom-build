import { APIError, type CollectionConfig } from 'payload'
import { canCreateReaderRecord, getReaderIdentity, readerOwnRecordWhere } from '../access/readers'

export const Bookmarks: CollectionConfig = {
  slug: 'bookmarks',
  admin: { hidden: true },
  access: {
    admin: () => false,
    create: ({ req }) => canCreateReaderRecord(req.user),
    read: ({ req }) => readerOwnRecordWhere(req.user),
    update: () => false,
    delete: ({ req }) => readerOwnRecordWhere(req.user),
  },
  indexes: [{ fields: ['reader', 'article'], unique: true }],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        const reader = getReaderIdentity(req.user)
        if (!reader) throw new APIError('A reader account is required to save a bookmark.', 401)
        data.reader = reader.id
        try {
          if (!data.article) throw new APIError('A published article is required.', 400)
          const article = await req.payload.findByID({
            collection: 'articles',
            id: typeof data.article === 'object' ? data.article.id : data.article,
            depth: 0,
            overrideAccess: true,
          })
          if (article._status !== 'published' || article.editorialStatus === 'archived') {
            throw new APIError('Only published articles can be bookmarked.', 404)
          }
        } catch (error) {
          if (error instanceof APIError) throw error
          throw new APIError('Only published articles can be bookmarked.', 404)
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'reader', type: 'relationship', relationTo: 'readers', required: true, index: true },
    { name: 'article', type: 'relationship', relationTo: 'articles', required: true, index: true },
  ],
}
