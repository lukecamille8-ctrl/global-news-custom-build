'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Locale } from '../lib/locale'

type ReaderSummary = { id: number; displayName: string }

export function ReaderPanel({ locale, articleID }: { locale: Locale; articleID?: number }) {
  const [reader, setReader] = useState<ReaderSummary | null>(null)
  const [bookmarked, setBookmarked] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [registering, setRegistering] = useState(false)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  const loadSession = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/readers/me', { cache: 'no-store' })
      if (!response.ok) return
      const result = (await response.json()) as { reader: ReaderSummary | null }
      setReader(result.reader)
      if (result.reader && articleID !== undefined) {
        const bookmarksResponse = await fetch('/api/v1/bookmarks', { cache: 'no-store' })
        if (bookmarksResponse.ok) {
          const bookmarks = (await bookmarksResponse.json()) as { bookmarks: Array<{ articleID: number }> }
          setBookmarked(bookmarks.bookmarks.some((bookmark) => bookmark.articleID === articleID))
        }
      }
    } catch {
      setStatus('Account status could not be loaded.')
    }
  }, [articleID])

  useEffect(() => {
    // Load external cookie-backed session state after the client mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSession()
  }, [loadSession])

  async function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setStatus('')
    try {
      if (registering) {
        const registerResponse = await fetch('/api/v1/readers/register', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, displayName }),
        })
        const registration = (await registerResponse.json()) as { error?: string }
        if (!registerResponse.ok) {
          setStatus(registration.error ?? 'Account registration failed.')
          return
        }
      }

      const loginResponse = await fetch('/api/readers/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!loginResponse.ok) {
        setStatus(registering ? 'Account created. Sign in with your new credentials.' : 'Sign-in failed. Check your credentials.')
        setRegistering(false)
        return
      }
      setPassword('')
      setStatus('Signed in.')
      await loadSession()
    } catch {
      setStatus('The account service is temporarily unavailable.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleBookmark() {
    if (articleID === undefined) return
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch('/api/v1/bookmarks', {
        method: bookmarked ? 'DELETE' : 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleID: String(articleID) }),
      })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        setStatus(result.error ?? 'The story could not be saved.')
        return
      }
      setBookmarked(!bookmarked)
      setStatus(bookmarked ? 'Removed from saved stories.' : 'Story saved.')
    } catch {
      setStatus('The story could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    try {
      await fetch('/api/readers/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      setReader(null)
      setBookmarked(false)
      setStatus('Signed out.')
    } catch {
      setStatus('Sign-out failed.')
    } finally {
      setBusy(false)
    }
  }

  if (reader) {
    return (
      <section className="reader-panel" aria-label="Reader account">
        <p>Signed in as <strong>{reader.displayName}</strong></p>
        <nav aria-label="Reader account navigation">
          <Link href={`/${locale}/account`}>Saved stories</Link>
        </nav>
        {articleID !== undefined ? (
          <button type="button" className="text-button" onClick={toggleBookmark} disabled={busy}>
            {bookmarked ? 'Remove saved story' : 'Save story'}
          </button>
        ) : null}
        <button type="button" className="text-button" onClick={signOut} disabled={busy}>Sign out</button>
        <p aria-live="polite" role="status">{status}</p>
      </section>
    )
  }

  return (
    <section className="reader-panel" aria-labelledby="reader-account-title">
      <h2 id="reader-account-title">Reader account</h2>
      <p>Sign in to save stories and join the conversation.</p>
      <form className="reader-form" onSubmit={submitAccount}>
        {registering ? (
          <label>
            Display name
            <input
              name="displayName"
              maxLength={100}
              autoComplete="nickname"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              required
            />
          </label>
        ) : null}
        <label>
          Email
          <input
            name="email"
            type="email"
            maxLength={254}
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            minLength={12}
            maxLength={128}
            autoComplete={registering ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button type="submit" disabled={busy}>{registering ? 'Create account' : 'Sign in'}</button>
      </form>
      <button
        className="text-button"
        type="button"
        onClick={() => {
          setRegistering(!registering)
          setStatus('')
        }}
      >
        {registering ? 'Already have an account? Sign in' : 'Create a reader account'}
      </button>
      <p aria-live="polite" role="status">{status}</p>
    </section>
  )
}
