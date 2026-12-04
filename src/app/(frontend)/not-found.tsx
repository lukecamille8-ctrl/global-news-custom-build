import Link from 'next/link'

export default function NotFound() {
  return (
    <main style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
      <h1>Page not found</h1>
      <p>The story you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link href="/">Back to home</Link>
    </main>
  )
}
