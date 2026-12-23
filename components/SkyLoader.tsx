'use client'
import dynamic from 'next/dynamic'

// The map depends on the visitor's clock, so it only renders in the browser.
export const SkyLoader = dynamic(() => import('./SkyMap').then(m => m.SkyMap), {
  ssr: false,
  loading: () => <div className="aspect-square w-full max-w-2xl rounded-full bg-navy-950" />,
})
