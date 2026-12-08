'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'

const SEQUENCE = 'admin'
const TAPS_NEEDED = 5
const TAP_WINDOW_MS = 2000

/**
 * Footer con numero di versione. Cinque tap rapidi sul footer aprono una tastiera
 * invisibile: digitando "admin" si arriva al login riservato. Nessun indizio
 * visivo: il footer sembra testo normale.
 */
export function VersionFooter({ version = '0.1.0' }: { version?: string }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const tapsRef = useRef({ count: 0, lastAt: 0 })
  const navigatedRef = useRef(false)

  function handleTap() {
    const now = Date.now()
    const taps = tapsRef.current

    // Conta i tap in sequenza: basta che tra un tap e l'altro passino meno di 2 s.
    taps.count = now - taps.lastAt > TAP_WINDOW_MS ? 1 : taps.count + 1
    taps.lastAt = now
    if (taps.count < TAPS_NEEDED) return

    taps.count = 0
    taps.lastAt = 0
    // focus() sincrono nel gestore del tap: su iOS la tastiera si apre solo così.
    inputRef.current?.focus()
  }

  // Legge il valore dell'input invece dei singoli tasti: su mobile la tastiera
  // può inserire più caratteri insieme (autocompletamento, correzione).
  function handleInput(event: React.FormEvent<HTMLInputElement>) {
    if (navigatedRef.current) return

    const value = event.currentTarget.value.toLowerCase().replace(/[^a-z]/g, '')
    if (!value.endsWith(SEQUENCE)) return

    navigatedRef.current = true
    event.currentTarget.value = ''
    inputRef.current?.blur()
    router.push('/admin/accesso?next=%2Fadmin')
  }

  return (
    <footer
      onClick={handleTap}
      className="mt-auto flex touch-manipulation flex-wrap items-center justify-center gap-x-2 gap-y-1 py-4 text-center text-xs text-background/50 select-none"
      aria-label={`OpenVolta versione ${version}`}
    >
      <span>© 2026 Andrea D’Ettorre — tutti i diritti riservati</span>
      <span>OpenVolta v{version}</span>
      <input
        ref={inputRef}
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        inputMode="text"
        onInput={handleInput}
        className="pointer-events-none fixed left-0 top-0 size-px text-base opacity-0 caret-transparent"
      />
    </footer>
  )
}