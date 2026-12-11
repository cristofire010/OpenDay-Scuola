import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, KeyRound, ShieldCheck, TriangleAlert } from 'lucide-react'
import { Brand } from '@/components/brand'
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
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium hover:bg-muted"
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
            <p role="alert" className="mt-4 flex gap-3 rounded-xl bg-destructive/10 p-4 text-base text-destructive">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <div className="mt-8 rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
            {/*
              Form HTML classico: nessun JavaScript necessario. Il server imposta il
              cookie di sessione e rimanda alla pagina giusta con un redirect 303.
            */}
            <form action="/api/auth/login" method="post" className="flex flex-col gap-4">
              <input type="hidden" name="next" value={target} />
              <div>
                <label htmlFor="username" className="block text-base font-bold">Nome utente</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  className="mt-2 h-11 w-full rounded-lg bg-background px-3.5 text-base font-mono"
                  placeholder="giulia.rinaldi"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-base font-bold">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={8}
                  className="mt-2 h-11 w-full rounded-lg bg-background px-3.5 text-base font-mono"
                  placeholder="La tua password"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-primary text-base font-bold text-primary-foreground transition-colors hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <KeyRound aria-hidden="true" className="size-4" />
                Accedi
              </button>
            </form>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <KeyRound className="size-4" aria-hidden="true" />
            Credenziali? Chiedile alla regia.
          </p>
        </div>
      </main>
    </div>
  )
}
