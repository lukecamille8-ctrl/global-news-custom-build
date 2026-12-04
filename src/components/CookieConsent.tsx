'use client'
import { useEffect, useState } from 'react'
export function CookieConsent() {
  const [show, setShow] = useState(false)
  useEffect(() => { // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!localStorage.getItem('consent')) setShow(true) }, [])
  if (!show) return null
  return (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#111827', color: '#fff', padding: '1rem', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
      <span>We use cookies to improve your experience.</span>
      <button type="button" onClick={() => { localStorage.setItem('consent', '1'); setShow(false) }}>Accept</button>
    </div>
  )
}
