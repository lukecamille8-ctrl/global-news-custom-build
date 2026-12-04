'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
export function AnalyticsTracker() {
  const pathname = usePathname()
  useEffect(() => {
    fetch('/api/v1/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: pathname, ts: Date.now(), ua: navigator.userAgent }) }).catch(() => {})
  }, [pathname])
  return null
}
