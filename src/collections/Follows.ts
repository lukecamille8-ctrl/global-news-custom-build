import { APIError, type CollectionConfig } from 'payload'
import { canCreateReaderRecord, getReaderIdentity, readerOwnRecordWhere } from '../access/readers'

export const Follows: CollectionConfig = {
  slug: 'follows',
  admin: { hidden: true },
  access: {
    admin: () => false,
    create: ({ req }) => canCreateReaderRecord(req.user),
    read: ({ req }) => readerOwnRecordWhere(req.user),
    update: () => false,
    delete: ({ req }) => readerOwnRecordWhere(req.user),
  },
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        const reader = getReaderIdentity(req.user)
        if (!reader) throw new APIError('A reader account is required to follow coverage.', 401)
        const hasSection = Boolean(data.section)
        const hasAuthor = Boolean(data.author)
        if (hasSection === hasAuthor) {
          throw new APIError('Follow exactly one section or author.', 400)
        }
        data.reader = reader.id
        return data
      },
    ],
  },
  fields: [
    { name: 'reader', type: 'relationship', relationTo: 'readers', required: true, index: true },
    { name: 'section', type: 'relationship', relationTo: 'sections', index: true },
    { name: 'author', type: 'relationship', relationTo: 'authors', index: true },
  ],
}
