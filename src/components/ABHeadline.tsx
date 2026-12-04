'use client'
import { useState, useEffect } from 'react'
export function ABHeadline({ a, b }: { a: string; b: string }) {
  const [variant, setVariant] = useState(a)
  useEffect(() => { // eslint-disable-next-line react-hooks/set-state-in-effect
    setVariant(Math.random() < 0.5 ? a : b) }, [a, b])
  return <h1>{variant}</h1>
}
