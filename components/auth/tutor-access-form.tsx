'use client'

import { useEffect, useState } from 'react'
import { KeyRound, LoaderCircle } from 'lucide-react'

/**
 * Il form resta HTML nativo (`action` + POST): il browser naviga e il server
 * imposta il cookie. Qui si aggiunge solo lo stato "in corso": il bottone si
 * disabilita e mostra la rotella, così un doppio tocco non invia due richieste.
 * Non blocchiamo l'invio (`preventDefault`): il flusso resta quello del server.
 */
export function TutorAccessForm({ next }: { next: string }) {
  const [pending, setPending] = useState(false)

  useEffect(() => {
    // Con il tasto Indietro iOS può ripristinare la pagina dalla cache:
    // senza questo, il bottone resterebbe disabilitato.
    const reset = () => setPending(false)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  // Lo stato parte un attimo dopo l'invio: se il bottone si disabilita dentro
  // l'evento `submit`, alcuni browser (Safari su iOS) annullano la richiesta.
  const handleSubmit = () => {
    window.setTimeout(() => setPending(true), 0)
  }

  useEffect(() => {
    if (!pending) return
    // Rete lentissima o invio interrotto: dopo 15 secondi il bottone torna attivo.
    const timer = window.setTimeout(() => setPending(false), 15000)
    return () => window.clearTimeout(timer)
  }, [pending])

  const inputClass =
    'mt-2 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-base font-mono shadow-xs transition-[border-color,box-shadow,background-color] duration-200 hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none disabled:opacity-70'

  return (
    <form
      action="/api/auth/login"
      method="post"
      aria-busy={pending}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="username" className="block text-base font-bold">
          Nome utente
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          aria-describedby="username-hint"
          className={inputClass}
          placeholder="giulia.rinaldi"
        />
        <p id="username-hint" className="mt-1.5 text-sm text-muted-foreground">
          Come te l’ha data la regia.
        </p>
      </div>
      <div>
        <label htmlFor="password" className="block text-base font-bold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          enterKeyHint="go"
          className={inputClass}
          placeholder="La tua password"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-base font-bold text-primary-foreground shadow-sm transition-[background-color,transform,box-shadow,opacity] duration-200 hover:bg-primary/85 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px active:shadow-none disabled:cursor-progress disabled:opacity-75 disabled:hover:shadow-sm"
      >
        {pending ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Accesso in corso
          </>
        ) : (
          <>
            <KeyRound aria-hidden="true" className="size-4" />
            Accedi
          </>
        )}
      </button>
    </form>
  )
}
