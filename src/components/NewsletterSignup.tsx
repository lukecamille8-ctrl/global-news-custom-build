'use client'
import { useState, type FormEvent } from 'react'

export function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  async function submit(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/v1/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
    setStatus(res.ok ? 'Subscribed!' : 'Invalid email')
    if (res.ok) setEmail('')
  }
  return (
    <form onSubmit={submit} className="newsletter-signup">
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" required />
      <button type="submit">Subscribe</button>
      {status ? <p>{status}</p> : null}
    </form>
  )
}
