import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, KeyRound, ShieldCheck, TriangleAlert } from 'lucide-react'
import { Brand } from '@/components/brand'
import { TutorAccessForm } from '@/components/auth/tutor-access-form'
import { safeNextPath } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Accesso tutor',
  robots: { index: false },
}

// La pagina legge i parametri di errore: niente HTML in cache con dati vecchi.
export const dynamic = 'force-dynamic'

const ERROR_MESSAGES: Record<string, string> = {
  credenziali: 'Nome utente o password non corretti.',
  password: 'Inserisci la password.',
  rate: 'Troppi tentativi. Riprova tra qualche minuto.',
  servizio: 'Il servizio di accesso non è raggiungibile. Riprova tra poco.',
  richiesta: 'Richiesta non valida. Riprova.',
}

export default async function TutorAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; errore?: string }>
}) {
  const params = await searchParams
  const requested = safeNextPath(params.next)
  // Un tutor non può entrare nelle aree dello staff: destinazione decisa qui.
  const target = requested.startsWith('/staff') || requested.startsWith('/admin') ? '/tutor' : requested
  const error = params.errore ? ERROR_MESSAGES[params.errore] ?? ERROR_MESSAGES.richiesta : null

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="section-shell flex h-[72px] items-center justify-between gap-4">
          <Brand />
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-[background-color,transform] duration-200 hover:bg-muted active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Torna al sito
          </Link>
        </div>
      </header>
      <main id="main-content" className="section-shell flex justify-center py-12 sm:py-20">
        <div className="w-full max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-sm font-bold text-background">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Area tutor
          </p>
          <h1 className="display mt-4 text-3xl sm:text-4xl">Accesso tutor</h1>

          {error && (
            // `key` cambia con il codice d'errore: l'animazione riparte a ogni tentativo.
            <p
              key={params.errore}
              role="alert"
              className="notice-enter mt-4 flex gap-3 rounded-xl bg-destructive/10 p-4 text-base text-destructive"
            >
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <div className="mt-8 animate-in rounded-2xl border bg-card p-5 shadow-sm duration-300 fade-in sm:p-7">
            {/*
              Form HTML classico: nessun JavaScript necessario. Il server imposta il
              cookie di sessione e rimanda alla pagina giusta con un redirect 303.
              Il componente aggiunge solo lo stato "Accesso in corso".
            */}
            <TutorAccessForm next={target} />
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <KeyRound className="size-4 shrink-0" aria-hidden="true" />
            Credenziali? Chiedile alla regia.
          </p>
        </div>
      </main>
    </div>
  )
}
