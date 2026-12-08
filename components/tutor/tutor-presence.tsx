'use client'

import { useEffect, useState } from 'react'
import { Wifi, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'

const HEARTBEAT_MS = 25_000

/**
 * Segnala alla regia che la pagina del tutor è aperta. Se il telefono viene spento,
 * bloccato o perde la connessione, gli heartbeat si fermano e il tutor risulta
 * offline: non riceve nuovi gruppi finché non riapre questa pagina.
 */
export function TutorPresence() {
  const [online, setOnline] = useState(true)

  useEffect(() => {
    let alive = true

    async function ping() {
      if (document.visibilityState !== 'visible') return
      try {
        const response = await fetch('/api/tutor/presence', { method: 'POST', cache: 'no-store' })
        if (alive) setOnline(response.ok)
      } catch {
        if (alive) setOnline(false)
      }
    }

    void ping()

    const timer = window.setInterval(() => {
      void ping()
    }, HEARTBEAT_MS)

    const onWake = () => {
      void ping()
    }
    document.addEventListener('visibilitychange', onWake)
    window.addEventListener('focus', onWake)

    return () => {
      alive = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onWake)
      window.removeEventListener('focus', onWake)
    }
  }, [])

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-bold',
        online ? 'bg-verde/20 text-foreground' : 'bg-destructive/10 text-destructive',
      )}
      title={
        online
          ? 'La regia sa che sei disponibile: puoi ricevere gruppi.'
          : 'Sei offline: tieni aperta questa pagina e controlla la connessione per ricevere gruppi.'
      }
    >
      {online ? <Wifi className="size-3.5" aria-hidden="true" /> : <WifiOff className="size-3.5" aria-hidden="true" />}
      {online ? 'Online' : 'Offline'}
    </span>
  )
}
