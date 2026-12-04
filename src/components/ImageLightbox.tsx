'use client'
import { useState } from 'react'
import Image from 'next/image'

export function ImageLightbox({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} style={{ border: 0, padding: 0, background: 'transparent', cursor: 'zoom-in' }}>
        <Image src={src} alt={alt} width={800} height={450} />
      </button>
      {open ? (
        <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', display: 'grid', placeItems: 'center', zIndex: 100, cursor: 'zoom-out' }}>
          <Image src={src} alt={alt} width={1600} height={900} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain' }} />
        </div>
      ) : null}
    </>
  )
}
