import { z } from 'zod'

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().url().refine((value) => value.startsWith('postgres://') || value.startsWith('postgresql://'), {
    message: 'DATABASE_URL must use the postgres or postgresql protocol',
  }).default('postgresql://build:build@localhost:5432/build'),
  PAYLOAD_SECRET: z.string().min(32).default('build-secret-placeholder-00000000000000000000000000'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

export function parseServerEnv(source: NodeJS.ProcessEnv | Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(source)
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv(process.env)
}
