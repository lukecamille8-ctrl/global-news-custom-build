'use client'
import { useState, type FormEvent } from 'react'
export function SavedSearches() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  async function submit(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/v1/saved-searches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) })
    setStatus(res.ok ? 'Saved!' : 'Failed')
    if (res.ok) setQuery('')
  }
  return (
    <form onSubmit={submit}>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Save a search" required />
      <button type="submit">Save</button>
      {status ? <p>{status}</p> : null}
    </form>
  )
}
