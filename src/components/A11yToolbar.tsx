'use client'
import { useEffect, useState } from 'react'

export function A11yToolbar() {
  const [size, setSize] = useState(100)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const stored = localStorage.getItem('fontScale')
    if (stored) {
      const v = Number(stored)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSize(v)
      document.documentElement.style.fontSize = `${v}%`
    }
  }, [])
  function change(delta: number) {
    const next = Math.min(150, Math.max(80, size + delta))
    setSize(next)
    document.documentElement.style.fontSize = `${next}%`
    localStorage.setItem('fontScale', String(next))
  }
  return (
    <div className="a11y-toolbar" aria-label="Accessibility options">
      <button type="button" onClick={() => change(-10)} aria-label="Decrease font size">A-</button>
      <button type="button" onClick={() => change(10)} aria-label="Increase font size">A+</button>
    </div>
  )
}
