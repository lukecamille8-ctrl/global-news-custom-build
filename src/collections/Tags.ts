import type { CollectionConfig } from 'payload'
import { canManageStaff, getStaffIdentity } from '../access/staff'

export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'Editorial',
  },
  access: {
    read: () => true,
    create: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    update: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    delete: () => false,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 80 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
  ],
}
