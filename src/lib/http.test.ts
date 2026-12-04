import { describe, expect, it } from 'vitest'
import { getPublicArticleID, isSameOriginMutation } from './request-validation'

describe('private mutation request guards', () => {
  it('requires an exact same-origin Origin header', () => {
    expect(isSameOriginMutation(new Request('https://news.example/api/action', {
      method: 'POST',
      headers: { origin: 'https://news.example' },
    }))).toBe(true)
    expect(isSameOriginMutation(new Request('https://news.example/api/action', {
      method: 'POST',
      headers: { origin: 'https://attacker.example' },
    }))).toBe(false)
    expect(isSameOriginMutation(new Request('https://news.example/api/action', { method: 'POST' }))).toBe(false)
  })

  it('accepts only safe positive integer article identifiers', () => {
    expect(getPublicArticleID('42')).toBe(42)
    expect(getPublicArticleID('0')).toBeNull()
    expect(getPublicArticleID('01')).toBeNull()
    expect(getPublicArticleID('4/../../users')).toBeNull()
    expect(getPublicArticleID('9007199254740992')).toBeNull()
  })
})
