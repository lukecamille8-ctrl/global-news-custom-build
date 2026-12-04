import { z } from 'zod'

const searchQuerySchema = z.string()
  .trim()
  .min(2)
  .max(100)
  .refine((value) => !/[\u0000-\u001f\u007f]/u.test(value))

export function parseSearchQuery(value: string) {
  return searchQuerySchema.safeParse(value)
}

export function escapeSearchPattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, '\\$&')}%`
}
