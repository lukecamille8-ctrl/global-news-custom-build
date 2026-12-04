'use client'
import { useEffect, useState } from 'react'
export default function AnalyticsPage() {
  const [text, setText] = useState('')
  useEffect(() => { fetch('/api/v1/analytics').then((r) => r.json()).then((d) => setText(JSON.stringify(d))) }, [])
  return (
    <main style={{ padding: '2rem' }}>
      <h1>Analytics</h1>
      <pre style={{ maxHeight: 400, overflow: 'auto' }}>{text}</pre>
    </main>
  )
}
