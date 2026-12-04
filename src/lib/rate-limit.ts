import { createHash } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres/drizzle'
import type { getPayload } from 'payload'
import { getServerEnv } from './env'

type PayloadInstance = Awaited<ReturnType<typeof getPayload>>

export function getClientAddress(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const realIP = headers.get('x-real-ip')?.trim()
  return forwarded || realIP || 'unknown'
}

export async function consumeRateLimit(
  payload: PayloadInstance,
  namespace: string,
  address: string,
  maximum: number,
  windowSeconds: number,
): Promise<boolean> {
  const env = getServerEnv()
  const key = createHash('sha256')
    .update(`${env.PAYLOAD_SECRET}:${namespace}:${address}`)
    .digest('hex')

  const result = await payload.db.drizzle.execute(sql`
    INSERT INTO "rate_limits" ("key", "window_started_at", "count")
    VALUES (${key}, NOW(), 1)
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "rate_limits"."window_started_at" <= NOW() - (${windowSeconds} * INTERVAL '1 second') THEN 1
        ELSE "rate_limits"."count" + 1
      END,
      "window_started_at" = CASE
        WHEN "rate_limits"."window_started_at" <= NOW() - (${windowSeconds} * INTERVAL '1 second') THEN NOW()
        ELSE "rate_limits"."window_started_at"
      END
    RETURNING "count"
  `)

  return Number(result.rows[0]?.count) <= maximum
}
