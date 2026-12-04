import path from 'node:path'
import { fileTypeFromBuffer } from 'file-type'
import { APIError, type CollectionConfig } from 'payload'
import { canManageStaff, getStaffIdentity, hasMinimumRole } from '../access/staff'

const allowedImageTypes = new Set(['image/avif', 'image/jpeg', 'image/png', 'image/webp'])

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['alt', 'mimeType', 'isPublic'],
    group: 'Editorial',
  },
  access: {
    read: ({ req }) => {
      const identity = getStaffIdentity(req.user)
      if (identity) return true
      return { isPublic: { equals: true } }
    },
    create: ({ req }) => Boolean(getStaffIdentity(req.user)),
    update: ({ req }) => hasMinimumRole(getStaffIdentity(req.user)?.role, 'editor'),
    delete: () => false,
  },
  hooks: {
    beforeOperation: [
      async ({ operation, req }) => {
        if (operation !== 'create' || !req.file) return
        if (req.file.data.byteLength > 10 * 1024 * 1024) {
          throw new APIError('Image exceeds the 10 MiB upload limit.', 413)
        }
        const detectedType = await fileTypeFromBuffer(req.file.data)
        if (!detectedType || !allowedImageTypes.has(detectedType.mime)) {
          throw new APIError('Upload must contain a supported JPEG, PNG, WebP, or AVIF image.', 415)
        }
      },
    ],
  },
  upload: {
    staticDir: path.resolve(process.cwd(), 'storage', 'media'),
    mimeTypes: [...allowedImageTypes],
    pasteURL: false,
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 320, position: 'centre' },
      { name: 'card', width: 960, height: undefined, position: 'centre' },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    { name: 'alt', type: 'text', required: true, maxLength: 250 },
    { name: 'caption', type: 'textarea', maxLength: 500 },
    { name: 'credit', type: 'text', required: true, maxLength: 160 },
    {
      name: 'isPublic',
      type: 'checkbox',
      defaultValue: false,
      access: {
        update: ({ req }) => canManageStaff(getStaffIdentity(req.user)?.role),
      },
    },
  ],
}
