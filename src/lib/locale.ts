export const SUPPORTED_LOCALES = ['en', 'fr', 'es'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export function isSupportedLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale)
}

export function localeName(locale: Locale): string {
  return {
    en: 'English',
    fr: 'Français',
    es: 'Español',
  }[locale]
}
