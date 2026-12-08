'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type CookieConsentState = 'idle' | 'shown' | 'accepted'

const COOKIE_CONSENT_KEY = 'openvolta_cookie_consent'

export function CookieConsent() {
  const [state, setState] = useState<CookieConsentState>('idle')

  useEffect(() => {
    const consented = localStorage.getItem(COOKIE_CONSENT_KEY)
    if (consented === 'yes') {
      setState('accepted')
      return
    }

    const dismissed = localStorage.getItem('openvolta_cookie_dismissed')
    if (dismissed === 'yes') {
      setState('idle')
      return
    }

    setState('shown')
  }, [])

  const accept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'yes')
    setState('accepted')
  }

  const dismiss = () => {
    localStorage.setItem('openvolta_cookie_dismissed', 'yes')
    setState('idle')
  }

  if (state === 'accepted' || state === 'idle') {
    return null
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
      className="fixed inset-0 z-[100] w-full overflow-y-auto bg-background/95 backdrop-blur-sm"
    >
      <div className="flex min-h-full w-full flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
        <div className="w-full max-w-3xl rounded-3xl border-2 border-border bg-card p-6 shadow-2xl sm:p-10">
          <p className="inline-flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-sm font-bold text-background">
            Cookie, privacy e termini
          </p>

          <h2 id="consent-title" className="display mt-4 text-3xl sm:text-4xl">
            Prima di iniziare
          </h2>

          <div className="mt-6 max-h-[55vh] space-y-6 overflow-y-auto pr-1 text-base leading-relaxed">
            <section>
              <h3 className="display-sm text-lg">Cookie necessari</h3>
              <p className="mt-2 text-muted-foreground">
                Usiamo un cookie tecnico per ricordare il tuo biglietto su questo dispositivo e il
                localStorage per ricordare questa scelta. Nessun cookie di profilazione o pubblicità.
              </p>
            </section>

            <section>
              <h3 className="display-sm text-lg">Privacy (sintesi)</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                <li>Raccogliamo solo nome, tappe, tutor assegnato e codice biglietto.</li>
                <li>Nessuna email, telefono, posizione (geolocalizzazione disattivata) né immagini.</li>
                <li>Fotocamera usata solo dallo scanner QR tutor, in locale: i fotogrammi non vengono salvati né trasmessi.</li>
                <li>Font caricati da Google (può registrare l’IP); analytics anonime in produzione (Vercel); dati su database Neon.</li>
              </ul>
              <p className="mt-2 text-sm">
                <Link href="/privacy" target="_blank" className="font-bold underline underline-offset-2">
                  Leggi la privacy policy completa
                </Link>
              </p>
            </section>

            <section>
              <h3 className="display-sm text-lg">Termini e condizioni (sintesi)</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                <li>Usa il servizio con dati veritieri e senza disturbare l’evento.</li>
                <li>Le credenziali staff/tutor sono personali e non vanno condivise.</li>
                <li>Lo scanner QR richiede la fotocamera (facoltativa: codice manuale in alternativa).</li>
                <li>Servizio fornito “così com’è”; l’organizzazione può modificarlo o sospenderlo.</li>
              </ul>
              <p className="mt-2 text-sm">
                <Link href="/termini" target="_blank" className="font-bold underline underline-offset-2">
                  Leggi i termini e condizioni completi
                </Link>
              </p>
            </section>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              onClick={accept}
              className="h-14 w-full rounded-xl border border-primary bg-primary px-6 text-lg font-bold text-primary-foreground transition-colors hover:bg-primary/80"
            >
              Accetto cookie, privacy e termini
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="h-12 w-full rounded-xl border border-border px-6 text-base font-medium text-foreground/60 transition-colors hover:bg-muted"
            >
              No, grazie
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}