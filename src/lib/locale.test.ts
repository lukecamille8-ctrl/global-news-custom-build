import { describe, expect, it } from 'vitest'
import { isSupportedLocale, localeName } from './locale'

describe('supported reader locales', () => {
  it('accepts configured locales and rejects unknown locale paths', () => {
    expect(isSupportedLocale('en')).toBe(true)
    expect(isSupportedLocale('fr')).toBe(true)
    expect(isSupportedLocale('es')).toBe(true)
    expect(isSupportedLocale('de')).toBe(true)
    expect(isSupportedLocale('zz')).toBe(false)
  })

  it('provides a native display name for each supported locale', () => {
    expect(localeName('en')).toBe('English')
    expect(localeName('fr')).toBe('Français')
    expect(localeName('es')).toBe('Español')
  })
})
