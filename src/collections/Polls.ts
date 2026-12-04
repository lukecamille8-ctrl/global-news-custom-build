import type { CollectionConfig } from 'payload'
import { canManageStaff, getStaffIdentity } from '../access/staff'

export const Polls: CollectionConfig = {
  slug: 'polls',
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'isActive', 'closesAt'],
    group: 'Engagement',
  },
  access: {
    admin: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    read: ({ req }) => getStaffIdentity(req.user) ? true : { isActive: { equals: true } },
    create: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    update: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    delete: () => false,
  },
  fields: [
    { name: 'question', type: 'text', required: true, maxLength: 240 },
    {
      name: 'options',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 8,
      fields: [
        { name: 'label', type: 'text', required: true, maxLength: 120 },
      ],
    },
    { name: 'article', type: 'relationship', relationTo: 'articles', required: true },
    { name: 'isActive', type: 'checkbox', defaultValue: false },
    {
      name: 'closesAt',
      type: 'date',
      required: true,
      validate: (value) => {
        if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return 'Provide a valid closing time.'
        return true
      },
    },
  ],
}
