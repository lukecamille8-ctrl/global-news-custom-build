import { z } from 'zod'

const serverEnvSchema = z.object({
  DATABASE_URL: z.url().refine((value) => value.startsWith('postgres://') || value.startsWith('postgresql://'), {
    message: 'DATABASE_URL must use the postgres or postgresql protocol',
  }),
  PAYLOAD_SECRET: z.string().min(32, 'PAYLOAD_SECRET must contain at least 32 characters'),
  NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000'),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

export function parseServerEnv(source: NodeJS.ProcessEnv | Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(source)
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv(process.env)
}
