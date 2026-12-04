import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Authors } from './src/collections/Authors'
import { AuthorFollows } from './src/collections/AuthorFollows'
import { Articles } from './src/collections/Articles'
import { Bookmarks } from './src/collections/Bookmarks'
import { Comments } from './src/collections/Comments'
import { Desks } from './src/collections/Desks'
import { Follows } from './src/collections/Follows'
import { Media } from './src/collections/Media'
import { PollVotes } from './src/collections/PollVotes'
import { Polls } from './src/collections/Polls'
import { PublishEvents } from './src/collections/PublishEvents'
import { Reactions } from './src/collections/Reactions'
import { RateLimits } from './src/collections/RateLimits'
import { Readers } from './src/collections/Readers'
import { processPublishEvent } from './src/jobs/processPublishEvent'
import { Sections } from './src/collections/Sections'
import { Series } from './src/collections/Series'
import { Tags } from './src/collections/Tags'
import { TranslationGroups } from './src/collections/TranslationGroups'
import { Users } from './src/collections/Users'
import { getServerEnv } from './src/lib/env'

const env = getServerEnv()
const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  sharp,
  admin: {
    user: Users.slug,
    components: {
      beforeDashboard: ['@/components/admin/DashboardWidget#DashboardWidget'],
    },
  },
  collections: [
    Users,
    Readers,
    Articles,
    Authors,
    AuthorFollows,
    Sections,
    Series,
    Desks,
    Tags,
    TranslationGroups,
    Media,
    Bookmarks,
    Follows,
    Reactions,
    Polls,
    PollVotes,
    Comments,
    PublishEvents,
    RateLimits,
  ],
  db: postgresAdapter({
    pool: {
      connectionString: env.DATABASE_URL,
    },
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'src/migrations'),
  }),
  jobs: {
    tasks: [
      {
        slug: 'process-publish-event',
        inputSchema: [
          { name: 'eventID', type: 'number', required: true },
        ],
        retries: 5,
        handler: processPublishEvent,
      },
    ],
    autoRun: [
      {
        cron: '* * * * *',
        queue: 'default',
        limit: 10,
      },
    ],
  },
  upload: {
    requestSizeLimit: 12 * 1024 * 1024,
    limits: {
      fileSize: 10 * 1024 * 1024,
      files: 1,
    },
    abortOnLimit: true,
  },
  secret: env.PAYLOAD_SECRET,
  typescript: {
    outputFile: './payload-types.ts',
  },
})
