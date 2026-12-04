import { describe, expect, it } from 'vitest'
import { parseServerEnv } from './env'

describe('parseServerEnv', () => {
  it('accepts a valid PostgreSQL URL and secret', () => {
    const env = parseServerEnv({
      DATABASE_URL: 'postgresql://news_dev:local-password@localhost:5432/global_news',
      PAYLOAD_SECRET: 'a-local-development-secret-with-more-than-32-characters',
    })

    expect(env.DATABASE_URL).toBe('postgresql://news_dev:local-password@localhost:5432/global_news')
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('http://localhost:3000')
  })

  it('rejects a non-PostgreSQL database URL', () => {
    expect(() =>
      parseServerEnv({
        DATABASE_URL: 'https://localhost/database',
        PAYLOAD_SECRET: 'a-local-development-secret-with-more-than-32-characters',
      }),
    ).toThrow(/postgres or postgresql/)
  })

  it('rejects a short Payload secret', () => {
    expect(() =>
      parseServerEnv({
        DATABASE_URL: 'postgresql://news_dev:local-password@localhost:5432/global_news',
        PAYLOAD_SECRET: 'short',
      }),
    ).toThrow(/at least 32 characters/)
  })
})
