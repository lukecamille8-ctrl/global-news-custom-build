import { APIError, type CollectionConfig } from 'payload'
import { canCreateReaderRecord, getReaderIdentity, readerOwnRecordWhere } from '../access/readers'

export const Reactions: CollectionConfig = {
  slug: 'reactions',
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
        if (!reader) throw new APIError('A reader account is required to react to a story.', 401)
        if (!data.article) throw new APIError('An article is required.', 400)
        const article = await req.payload.findByID({
          collection: 'articles',
          id: typeof data.article === 'object' ? data.article.id : data.article,
          depth: 0,
          overrideAccess: true,
        })
        if (article._status !== 'published' || article.editorialStatus === 'archived') {
          throw new APIError('Reactions are available only for published stories.', 404)
        }
        data.reader = reader.id
        return data
      },
    ],
  },
  fields: [
    { name: 'reader', type: 'relationship', relationTo: 'readers', required: true, index: true },
    { name: 'article', type: 'relationship', relationTo: 'articles', required: true, index: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: [
        { label: 'Helpful', value: 'helpful' },
        { label: 'Important', value: 'important' },
      ],
    },
  ],
}
