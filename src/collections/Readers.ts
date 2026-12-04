import type { CollectionConfig } from 'payload'
import { readerOwnRecordWhere } from '../access/readers'

export const Readers: CollectionConfig = {
  slug: 'readers',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    forgotPassword: {
      generateEmailHTML: () => '<p>Password reset is not configured in local development.</p>',
      generateEmailSubject: () => 'Reader account password reset',
    },
  },
  admin: {
    hidden: true,
    useAsTitle: 'email',
  },
  access: {
    admin: () => false,
    create: () => false,
    read: ({ req }) => readerOwnRecordWhere(req.user),
    update: ({ req }) => readerOwnRecordWhere(req.user),
    delete: () => false,
  },
  fields: [
    { name: 'displayName', type: 'text', required: true, maxLength: 100 },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: { hidden: true },
      access: {
        create: () => false,
        update: () => false,
      },
    },
  ],
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (!user.isActive) throw new Error('This reader account is disabled.')
        return user
      },
    ],
  },
}
