'use client'
import { useState, type FormEvent } from 'react'
export function EmailAlerts() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  async function submit(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/v1/alerts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
    setStatus(res.ok ? 'Alerts enabled!' : 'Failed')
    if (res.ok) setEmail('')
  }
  return (
    <form onSubmit={submit}>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for alerts" required />
      <button type="submit">Enable alerts</button>
      {status ? <p>{status}</p> : null}
    </form>
  )
}
