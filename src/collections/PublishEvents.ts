import type { CollectionConfig } from 'payload'

export const PublishEvents: CollectionConfig = {
  slug: 'publish-events',
  admin: {
    hidden: true,
  },
  access: {
    admin: () => false,
    create: () => false,
    read: () => false,
    update: () => false,
    delete: () => false,
  },
  indexes: [
    { fields: ['eventKey'], unique: true },
    { fields: ['status', 'createdAt'] },
  ],
  fields: [
    { name: 'eventKey', type: 'text', required: true, unique: true },
    { name: 'articleID', type: 'number', required: true, index: true },
    { name: 'paths', type: 'json', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    { name: 'attempts', type: 'number', required: true, defaultValue: 0, min: 0 },
    { name: 'lastAttemptAt', type: 'date' },
    { name: 'lastError', type: 'textarea', maxLength: 1000 },
    { name: 'deliveredAt', type: 'date' },
  ],
}
