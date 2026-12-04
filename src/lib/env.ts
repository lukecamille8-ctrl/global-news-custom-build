import { z } from 'zod'

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().optional().transform((v) => (v && v.startsWith('postgres') ? v : 'postgresql://build:build@localhost:5432/build')),
  PAYLOAD_SECRET: z.string().optional().transform((v) => (v && v.length >= 32 ? v : 'build-secret-placeholder-00000000000000000000000000')),
  NEXT_PUBLIC_SITE_URL: z.string().optional().transform((v) => (v && /^https?:\/\//.test(v) ? v : 'http://localhost:3000')),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

export function parseServerEnv(source: NodeJS.ProcessEnv | Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(source)
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv(process.env)
}
