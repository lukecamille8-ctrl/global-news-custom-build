import { describe, expect, it } from 'vitest'
import { escapeSearchPattern, parseSearchQuery } from './search'

describe('public search query validation', () => {
  it('trims and accepts bounded user terms', () => {
    expect(parseSearchQuery('  world news  ')).toMatchObject({ success: true, data: 'world news' })
    expect(parseSearchQuery('')).toMatchObject({ success: false })
    expect(parseSearchQuery('x')).toMatchObject({ success: false })
    expect(parseSearchQuery('x'.repeat(101))).toMatchObject({ success: false })
    expect(parseSearchQuery('news\nadmin')).toMatchObject({ success: false })
  })

  it('escapes SQL LIKE wildcard characters in user input', () => {
    expect(escapeSearchPattern('100%_safe')).toBe('%100\\%\\_safe%')
    expect(escapeSearchPattern(String.raw`a\b`)).toBe(String.raw`%a\\b%`)
  })
})
