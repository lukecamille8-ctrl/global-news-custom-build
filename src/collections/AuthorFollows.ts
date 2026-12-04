import type { CollectionConfig } from 'payload'
export const AuthorFollows: CollectionConfig = {
  slug: 'author-follows',
  admin: { group: 'Readers' },
  access: { read: () => true, create: () => true, update: () => true, delete: () => true },
  fields: [
    { name: 'reader', type: 'relationship', relationTo: 'readers', required: true },
    { name: 'author', type: 'relationship', relationTo: 'authors', required: true },
  ],
}
