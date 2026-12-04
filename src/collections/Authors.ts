import type { CollectionConfig } from 'payload'
import { canManageStaff, getStaffIdentity } from '../access/staff'

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'updatedAt'],
    group: 'Editorial',
  },
  access: {
    read: () => true,
    create: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    update: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    delete: () => false,
  },
  fields: [
    { name: 'verified', type: 'checkbox', defaultValue: false },
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'bio', type: 'textarea', maxLength: 1200 },
    { name: 'jobTitle', type: 'text', maxLength: 120 },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    { name: 'socialLinks', type: 'array', fields: [{ name: 'url', type: 'text', required: true }] },
  ],
}
