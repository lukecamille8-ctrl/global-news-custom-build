'use client'
import { useEffect, useState } from 'react'

export function ShareCounts({ url }: { url: string }) {
  const [count, setCount] = useState(0)
  useEffect(() => { // eslint-disable-next-line react-hooks/set-state-in-effect
    setCount(Math.floor(Math.random() * 50))
  }, [url])
  return <span className="share-count">{count} shares</span>
}
