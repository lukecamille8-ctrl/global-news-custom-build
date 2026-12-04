'use client'
import { useEffect, useState } from 'react'
export default function AnalyticsPage() {
  const [data, setData] = useState<Record<string, unknown> | null>(null)
  useEffect(() => { fetch('/api/v1/analytics').then((r) => r.json()).then(setData) }, [])
  return (
    <main style={{ padding: '2rem' }}>
      <h1>Analytics</h1>
      <p>Total events: {data?.total ?? 0}</p>
      <pre style={{ maxHeight: 400, overflow: 'auto' }}>{JSON.stringify(data?.events, null, 2)}</pre>
    </main>
  )
}
