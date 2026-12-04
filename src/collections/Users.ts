import type { CollectionConfig } from 'payload'
import { canManageStaff, getStaffIdentity, STAFF_ROLES } from '../access/staff'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  admin: {
    useAsTitle: 'email',
    group: 'Newsroom',
  },
  access: {
    admin: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
    create: async ({ req }) => {
      const identity = getStaffIdentity(req.user)
      if (identity) return canManageStaff(identity.role)
      const users = await req.payload.find({
        collection: 'users',
        depth: 0,
        limit: 1,
        overrideAccess: true,
      })
      return users.totalDocs === 0
    },
    read: ({ req }) => {
      const identity = getStaffIdentity(req.user)
      if (!identity) return false
      if (canManageStaff(identity.role)) return true
      return { id: { equals: identity.id } }
    },
    update: ({ req }) => {
      const identity = getStaffIdentity(req.user)
      if (!identity) return false
      if (canManageStaff(identity.role)) return true
      return { id: { equals: identity.id } }
    },
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || req.user) return data
        const users = await req.payload.find({
          collection: 'users',
          depth: 0,
          limit: 1,
          overrideAccess: true,
        })
        if (users.totalDocs === 0) data.role = 'administrator'
        return data
      },
    ],
    beforeLogin: [
      ({ user }) => {
        if (!user.isActive) throw new Error('This newsroom account is disabled.')
        return user
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'reporter',
      required: true,
      options: STAFF_ROLES.map((value) => ({ label: value.replace('_', ' '), value })),
      access: {
        update: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      access: {
        update: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
      },
    },
  ],
}
