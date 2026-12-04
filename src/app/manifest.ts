import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'The World Desk',
    short_name: 'World Desk',
    start_url: '/',
    display: 'standalone',
    background_color: '#f8fafc',
    theme_color: '#111827',
    icons: [{ src: '/logo.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
