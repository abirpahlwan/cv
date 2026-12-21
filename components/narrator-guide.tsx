'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Headphones, Pause, Play, X } from 'lucide-react'
import narrationContent from '@/lib/narration-content.json'

type NarrationRoute = keyof typeof narrationContent

export function NarratorGuide() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speechUnavailable, setSpeechUnavailable] = useState(false)
  const route = (pathname in narrationContent ? pathname : '/') as NarrationRoute
  const narration = narrationContent[route]

  const stopNarration = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsPlaying(false)
  }, [])

  useEffect(() => {
    stopNarration()
    setSpeechUnavailable(false)
    return stopNarration
  }, [route, stopNarration])

  function togglePlayback() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechUnavailable(true)
      return
    }

    const speech = window.speechSynthesis
    if (isPlaying) {
      speech.pause()
      setIsPlaying(false)
      return
    }

    if (speech.paused) {
      speech.resume()
      setIsPlaying(true)
      return
    }

    speech.cancel()
    const utterance = new SpeechSynthesisUtterance(narration.transcript)
    utterance.onend = () => setIsPlaying(false)
    utterance.onerror = () => setIsPlaying(false)
    speech.speak(utterance)
    setIsPlaying(true)
  }

  return (
    <aside className="fixed bottom-5 left-5 z-40 sm:bottom-7 sm:left-7" aria-label="Audio site tour">
      {isOpen && (
        <section className="mb-3 w-[min(360px,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl" aria-labelledby="narrator-title">
          <header className="flex items-center justify-between gap-4 bg-neutral-950 px-4 py-3 text-white">
            <div>
              <h2 id="narrator-title" className="text-sm font-semibold">A guided tour of {narration.title}</h2>
              <p className="text-xs text-neutral-300">Read aloud using your device&apos;s voice · transcript included</p>
            </div>
            <button type="button" onClick={() => { stopNarration(); setIsOpen(false) }} className="rounded-md p-2 text-neutral-300 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" aria-label="Close audio tour">
              <X className="size-4" />
            </button>
          </header>
          <div className="space-y-3 p-4">
            <p className="text-sm leading-relaxed text-neutral-700" aria-live="polite">{narration.transcript}</p>
            {speechUnavailable && <p role="status" className="text-xs text-neutral-500">Read-aloud isn&apos;t supported in this browser. The full narration is shown above.</p>}
            <button type="button" onClick={togglePlayback} disabled={speechUnavailable} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 disabled:cursor-not-allowed disabled:opacity-50" aria-label={isPlaying ? 'Pause narration' : 'Play narration'}>
              {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
              {isPlaying ? 'Pause narration' : 'Play narration'}
            </button>
          </div>
        </section>
      )}
      <button type="button" onClick={() => setIsOpen((open) => !open)} className="flex min-h-11 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-3 text-sm font-medium text-neutral-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900" aria-expanded={isOpen} aria-label={isOpen ? 'Close audio tour' : 'Open audio tour'}>
        <Headphones className="size-4" />
        <span>{isOpen ? 'Close tour' : 'Audio tour'}</span>
      </button>
    </aside>
  )
}
