import { APIError, type CollectionConfig } from 'payload'
import { canCreateReaderRecord, getReaderIdentity } from '../access/readers'
import { getStaffIdentity, hasMinimumRole } from '../access/staff'

export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['article', 'reader', 'moderationStatus', 'createdAt'],
    group: 'Engagement',
  },
  access: {
    admin: ({ req }) => hasMinimumRole(getStaffIdentity(req.user)?.role, 'editor'),
    create: ({ req }) => canCreateReaderRecord(req.user),
    read: ({ req }) => {
      const staff = getStaffIdentity(req.user)
      if (hasMinimumRole(staff?.role, 'editor')) return true
      if (getReaderIdentity(req.user)) return { moderationStatus: { equals: 'approved' } }
      return { moderationStatus: { equals: 'approved' } }
    },
    update: ({ req }) => hasMinimumRole(getStaffIdentity(req.user)?.role, 'editor'),
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'update') {
          if (!hasMinimumRole(getStaffIdentity(req.user)?.role, 'editor')) {
            throw new APIError('Only editors can moderate comments.', 403)
          }
          return data
        }

        const reader = getReaderIdentity(req.user)
        if (!reader) throw new APIError('A reader account is required to comment.', 401)
        data.reader = reader.id
        data.moderationStatus = 'pending'

        if (!data.article || typeof data.body !== 'string' || data.body.trim().length < 3) {
          throw new APIError('Choose an article and enter a comment of at least three characters.', 400)
        }
        const article = await req.payload.findByID({
          collection: 'articles',
          id: typeof data.article === 'object' ? data.article.id : data.article,
          depth: 0,
          overrideAccess: true,
        })
        if (article._status !== 'published' || article.editorialStatus === 'archived') {
          throw new APIError('Comments are available only on published stories.', 404)
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'article', type: 'relationship', relationTo: 'articles', required: true, index: true },
    { name: 'reader', type: 'relationship', relationTo: 'readers', required: true, index: true },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      maxLength: 2000,
      admin: { description: 'Plain text only. Comments are never rendered as HTML.' },
    },
    {
      name: 'moderationStatus',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: {
        update: ({ req }) => hasMinimumRole(getStaffIdentity(req.user)?.role, 'editor'),
      },
    },
  ],
}
