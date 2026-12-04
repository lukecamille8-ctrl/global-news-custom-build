'use client'

import { useEffect, useState, type FormEvent } from 'react'
import type { Locale } from '../lib/locale'
import { ReaderPanel } from './ReaderPanel'

type Poll = {
  id: number
  question: string
  closesAt: string
  options: Array<{ id: string; label: string; votes: number }>
}

type Comment = {
  id: number
  body: string
  displayName: string
  createdAt: string
}

export function ArticleEngagement({
  articleID,
  locale,
  pollIDs,
}: {
  articleID: number
  locale: Locale
  pollIDs: number[]
}) {
  const [reaction, setReaction] = useState<'helpful' | 'important' | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [polls, setPolls] = useState<Poll[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')

  useEffect(() => {
    async function loadEngagement() {
      const [commentResult, ...pollResults] = await Promise.all([
        fetch(`/api/v1/articles/${articleID}/comments`, { cache: 'no-store' })
          .then(async (response) => response.ok ? response.json() as Promise<{ comments: Comment[] }> : { comments: [] })
          .catch(() => ({ comments: [] })),
        ...pollIDs.map((pollID) =>
          fetch(`/api/v1/polls/${pollID}`, { cache: 'no-store' })
            .then(async (response) => {
              if (!response.ok) return null
              return (await response.json() as { poll: Poll }).poll
            })
            .catch(() => null),
        ),
      ])
      setComments(commentResult.comments)
      setPolls(pollResults.filter((poll): poll is Poll => poll !== null))
    }
    void loadEngagement()
  }, [articleID, pollIDs])

  async function sendReaction(kind: 'helpful' | 'important') {
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch(`/api/v1/articles/${articleID}/reactions`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind }),
      })
      const result = (await response.json()) as { error?: string; status?: string; kind?: 'helpful' | 'important' }
      if (!response.ok) {
        setMessage(result.error ?? 'Your reaction could not be recorded.')
      } else {
        setReaction(result.status === 'removed' ? null : result.kind ?? kind)
        setMessage(result.status === 'removed' ? 'Reaction removed.' : 'Thanks for your feedback.')
      }
    } catch {
      setMessage('Your reaction could not be recorded.')
    } finally {
      setBusy(false)
    }
  }

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch(`/api/v1/articles/${articleID}/comments`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: commentText }),
      })
      const result = (await response.json()) as { error?: string; status?: string }
      if (!response.ok) {
        setMessage(result.error ?? 'Your comment could not be submitted.')
      } else {
        setCommentText('')
        setMessage('Comment submitted for moderation.')
      }
    } catch {
      setMessage('Your comment could not be submitted.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="engagement" aria-label="Reader engagement">
      <ReaderPanel locale={locale} articleID={articleID} />
      <section aria-labelledby="reaction-title">
        <h2 id="reaction-title">Was this story useful?</h2>
        <div className="engagement-actions">
          <button type="button" aria-pressed={reaction === 'helpful'} disabled={busy} onClick={() => void sendReaction('helpful')}>
            Helpful
          </button>
          <button type="button" aria-pressed={reaction === 'important'} disabled={busy} onClick={() => void sendReaction('important')}>
            Important
          </button>
        </div>
      </section>
      {polls.map((poll) => (
        <PollWidget key={poll.id} poll={poll} />
      ))}
      <section className="comment-section" aria-labelledby="comments-title">
        <h2 id="comments-title">Reader discussion</h2>
        <form className="reader-form" onSubmit={submitComment}>
          <label>
            Add a comment
            <textarea
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              minLength={3}
              maxLength={2000}
              rows={4}
              required
            />
          </label>
          <button type="submit" disabled={busy}>Submit for moderation</button>
        </form>
        <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <p>{comment.body}</p>
              <p className="story-byline">{comment.displayName} · {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(comment.createdAt))}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="engagement-status" role="status" aria-live="polite">{message}</p>
    </section>
  )
}

function PollWidget({ poll }: { poll: Poll }) {
  const [selected, setSelected] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState<Poll | null>(null)

  async function vote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    setBusy(true)
    try {
      const response = await fetch(`/api/v1/polls/${poll.id}/votes`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionID: selected }),
      })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        setMessage(result.error ?? 'Your vote could not be recorded.')
        return
      }
      const refreshed = await fetch(`/api/v1/polls/${poll.id}`, { cache: 'no-store' })
      if (refreshed.ok) setResults((await refreshed.json() as { poll: Poll }).poll)
      setMessage('Vote recorded.')
    } catch {
      setMessage('Your vote could not be recorded.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="poll-widget" aria-labelledby={`poll-${poll.id}-question`}>
      <h2 id={`poll-${poll.id}-question`}>{poll.question}</h2>
      <form onSubmit={vote}>
        {(results ?? poll).options.map((option) => (
          <label className="poll-option" key={option.id}>
            <input
              type="radio"
              name={`poll-${poll.id}`}
              value={option.id}
              checked={selected === option.id}
              onChange={() => setSelected(option.id)}
              disabled={Boolean(results)}
              required
            />
            <span>{option.label}</span>
            {results ? <span className="poll-votes">{option.votes} votes</span> : null}
          </label>
        ))}
        {!results ? <button type="submit" disabled={busy || !selected}>Vote</button> : null}
      </form>
      <p role="status" aria-live="polite">{message}</p>
    </section>
  )
}
