import type { CollectionConfig } from 'payload'
export const Series: CollectionConfig = {
  slug: 'series',
  admin: { useAsTitle: 'title', group: 'Editorial' },
  access: { read: () => true, create: () => true, update: () => true, delete: () => false },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'description', type: 'textarea' },
  ],
}
