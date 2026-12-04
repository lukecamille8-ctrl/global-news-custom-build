import type { CollectionConfig } from 'payload'

export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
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
  indexes: [{ fields: ['windowStartedAt'] }],
  fields: [
    { name: 'key', type: 'text', required: true, unique: true },
    { name: 'windowStartedAt', type: 'date', required: true },
    { name: 'count', type: 'number', required: true, min: 0 },
  ],
}
