'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Locale } from '../lib/locale'

type Bookmark = {
  id: number
  articleID: number
  slug: string
  language: Locale
  headline: string
  publishedAt: string | null
}

export function BookmarkList({ locale }: { locale: Locale }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [message, setMessage] = useState('Loading saved stories…')

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch('/api/v1/bookmarks', { cache: 'no-store' })
        if (response.status === 401) {
          setMessage('Sign in to view your saved stories.')
          return
        }
        if (!response.ok) {
          setMessage('Saved stories could not be loaded.')
          return
        }
        const result = (await response.json()) as { bookmarks: Bookmark[] }
        setBookmarks(result.bookmarks)
        setMessage(result.bookmarks.length ? '' : 'You have not saved any stories yet.')
      } catch {
        setMessage('Saved stories could not be loaded.')
      }
    }
    void load()
  }, [])

  return (
    <section className="bookmark-list" aria-labelledby="saved-stories-title">
      <h1 id="saved-stories-title">Saved stories</h1>
      {message ? <p role="status">{message}</p> : null}
      <ul>
        {bookmarks.map((bookmark) => (
          <li key={bookmark.id}>
            <Link href={`/${bookmark.language}/${bookmark.slug}`}>{bookmark.headline}</Link>
            {bookmark.publishedAt ? (
              <time dateTime={bookmark.publishedAt}>
                {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(bookmark.publishedAt))}
              </time>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
