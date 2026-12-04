'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import type { Locale } from '../lib/locale'

type SearchResult = {
  id: number
  slug: string
  headline: string
  standfirst: string | null
  publishedAt: string | null
  author: string | null
}

export function SearchPanel({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<SearchResult[]>([])

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) { // eslint-disable-next-line react-hooks/set-state-in-effect
      setSuggestions([]); return }
    const handle = setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(term)}&lang=${locale}`, { cache: 'no-store' })
        if (res.ok) {
          const r = (await res.json()) as { results?: SearchResult[] }
          setSuggestions((r.results ?? []).slice(0, 5))
        }
      } catch { setSuggestions([]) }
    }, 250)
    return () => clearTimeout(handle)
  }, [query, locale])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = query.trim()
    if (term.length < 2 || term.length > 100) {
      setMessage('Enter between 2 and 100 characters.')
      setResults([])
      return
    }

    setLoading(true)
    setMessage('')
    try {
      const response = await fetch(`/api/v1/search?q=${encodeURIComponent(term)}&lang=${locale}`, {
        cache: 'no-store',
      })
      const result = (await response.json()) as { results?: SearchResult[]; error?: string }
      if (!response.ok) {
        setResults([])
        setMessage(result.error ?? 'Search is temporarily unavailable.')
        return
      }
      setResults(result.results ?? [])
      setMessage(result.results?.length ? `${result.results.length} matching stories.` : 'No matching stories found.')
    } catch {
      setResults([])
      setMessage('Search is temporarily unavailable. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="search-panel" aria-labelledby="search-title">
      <h1 id="search-title">Search reporting</h1>
      <form onSubmit={submit}>
        <label htmlFor="story-search">Keywords</label>
        <div className="search-controls">
          <input
            id="story-search"
            name="q"
            type="search"
            minLength={2}
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
          </div>
          {suggestions.length > 0 ? (
            <ul className="search-suggestions">
              {suggestions.map((s) => (
                <li key={s.id}><Link href={`/${locale}/${s.slug}`}>{s.headline}</Link></li>
              ))}
            </ul>
          ) : null}
      </form>
      <p className="search-status" aria-live="polite" role="status">{message}</p>
      <ul className="search-results">
        {results.map((result) => (
          <li key={result.id}>
            <h2><Link href={`/${locale}/${result.slug}`}>{result.headline}</Link></h2>
            {result.standfirst ? <p>{result.standfirst}</p> : null}
            <p className="story-byline">
              {result.author ? `By ${result.author}` : 'The World Desk'}
              {result.publishedAt ? ` · ${new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(result.publishedAt))}` : ''}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
