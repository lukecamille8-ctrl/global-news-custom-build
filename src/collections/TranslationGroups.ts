import type { CollectionConfig } from 'payload'
import { canManageStaff, getStaffIdentity } from '../access/staff'

export const TranslationGroups: CollectionConfig = {
  slug: 'translation-groups',
  admin: {
    useAsTitle: 'groupKey',
    defaultColumns: ['groupKey', 'updatedAt'],
    group: 'Editorial',
  },
  access: {
    read: ({ req }) => Boolean(getStaffIdentity(req.user)),
    create: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    update: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    delete: () => false,
  },
  fields: [
    {
      name: 'groupKey',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Stable identifier joining independently published language versions.' },
    },
  ],
}
