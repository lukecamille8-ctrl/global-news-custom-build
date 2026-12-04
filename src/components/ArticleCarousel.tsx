'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Article } from '../../payload-types'
import type { Locale } from '../lib/locale'

export function ArticleCarousel({ articles, locale }: { articles: Article[]; locale: Locale }) {
  const [index, setIndex] = useState(0)
  const items = articles.slice(0, 6)

  useEffect(() => {
    if (items.length <= 1) return
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 3000)
    return () => clearInterval(id)
  }, [items.length])

  if (items.length === 0) return null
  const article = items[index]

  return (
    <section className="carousel" aria-label="Featured stories">
      <Link href={`/${locale}/${article.slug}`}>
        <h2>{article.headline}</h2>
      </Link>
      <div className="carousel-dots">
        {items.map((_, i) => (
          <button key={i} onClick={() => setIndex(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index} />
        ))}
      </div>
    </section>
  )
}
