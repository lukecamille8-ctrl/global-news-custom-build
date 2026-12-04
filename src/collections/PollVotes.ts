import { APIError, type CollectionConfig } from 'payload'
import { canCreateReaderRecord, getReaderIdentity, readerOwnRecordWhere } from '../access/readers'

export const PollVotes: CollectionConfig = {
  slug: 'poll-votes',
  admin: { hidden: true },
  access: {
    admin: () => false,
    create: ({ req }) => canCreateReaderRecord(req.user),
    read: ({ req }) => readerOwnRecordWhere(req.user),
    update: () => false,
    delete: () => false,
  },
  indexes: [{ fields: ['reader', 'poll'], unique: true }],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        const reader = getReaderIdentity(req.user)
        if (!reader) throw new APIError('A reader account is required to vote.', 401)
        if (!data.poll || typeof data.optionID !== 'string') throw new APIError('Poll and option are required.', 400)

        const pollID = typeof data.poll === 'object' ? data.poll.id : data.poll
        const poll = await req.payload.findByID({
          collection: 'polls',
          id: pollID,
          depth: 0,
          overrideAccess: true,
        })
        if (!poll.isActive || Date.parse(poll.closesAt) <= Date.now()) {
          throw new APIError('This poll is closed.', 409)
        }
        if (!poll.options?.some((option) => option.id === data.optionID)) {
          throw new APIError('Select a valid poll option.', 400)
        }
        const article = await req.payload.findByID({
          collection: 'articles',
          id: typeof poll.article === 'object' ? poll.article.id : poll.article,
          depth: 0,
          overrideAccess: true,
        })
        if (article._status !== 'published' || article.editorialStatus === 'archived') {
          throw new APIError('This poll is no longer available.', 404)
        }
        data.reader = reader.id
        return data
      },
    ],
  },
  fields: [
    { name: 'reader', type: 'relationship', relationTo: 'readers', required: true, index: true },
    { name: 'poll', type: 'relationship', relationTo: 'polls', required: true, index: true },
    { name: 'optionID', type: 'text', required: true },
  ],
}
