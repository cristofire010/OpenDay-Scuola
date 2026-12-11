import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import QRCode from 'qrcode'
import { Clock, MapPin } from 'lucide-react'
import { Brand } from '@/components/brand'
import { Badge } from '@/components/assignment/badge'
import { TicketCompletionWatcher } from '@/components/assignment/ticket-completion-watcher'
import { TripEnded } from '@/components/assignment/trip-ended'
import { getAssignment, getQueueStatus } from '@/lib/assignments'
import { hasSurveyUnlock } from '@/lib/survey-access'
import { getExperiment } from '@/lib/experiments'
import { formatScanCode } from '@/lib/scan-codes'

export const metadata: Metadata = {
  title: 'Il tuo giro',
  description: 'Laboratori e tutor per il tuo giro all’open day.',
}

export const dynamic = 'force-dynamic'
export default async function AssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const assignment = await getAssignment(id)

  if (!assignment) notFound()

  // Turno concluso: il biglietto non è "sparito", è stato completato. Mostriamo
  // uno stato esplicito invece della generica pagina "biglietto non trovato".
  if (assignment.participant.completedAt) return <TripEnded reason="completed" />

  if (!(await hasSurveyUnlock(id))) {
    redirect(`/sondaggio/${id}`)
  }

  const { participant, station } = assignment
  const stops = assignment.stops

  const queueStatus = await getQueueStatus(id)
  const isQueued = queueStatus?.queued ?? false
  const queuePosition = queueStatus?.position ?? 1
  const tutorName = isQueued
    ? 'In attesa di un tutor libero'
    : participant.assignedTutorName ?? 'Da assegnare'

  const firstExperiment = getExperiment(stops[0]?.slug ?? station.slug)
  // Il QR contiene solo il codice del biglietto: niente link, niente indirizzi da aggiornare.
  const qr = await QRCode.toDataURL(participant.scanCode, {
    width: 180,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#141c3a', light: '#ffffff' },
  })

  // L'intestazione colorata usa la linea del primo laboratorio: colore e inchiostro
  // arrivano dai token (--line / --line-foreground), quindi il contrasto è verificato.
  const ticketAccent = firstExperiment?.accent ?? 'blu'

  return (
    <div className="min-h-screen bg-background">
      <TicketCompletionWatcher id={id} />
      <header className="border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[820px] items-center px-4 sm:px-6">
          <Brand className="[&_svg]:size-6 [&_span]:text-sm sm:[&_svg]:size-7 sm:[&_span]:text-base" />
        </div>
      </header>

      <main id="main-content" className="flex min-h-0 flex-1 flex-col pb-6 pt-4 sm:pb-8 sm:pt-6">
        <div className="mx-auto flex min-h-0 w-full max-w-[820px] flex-1 flex-col">
          <div className="mx-4 sm:mx-8">
            <h1 className="mb-3 text-center text-[clamp(1.6rem,4vw,2.4rem)] font-bold tracking-tight text-foreground sm:text-left sm:text-3xl">
              Il tuo biglietto
            </h1>

            {isQueued && (
              <div className="mb-5 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-amber-800 sm:mb-6 sm:p-5">
                <Clock className="shrink-0 size-5 text-amber-600" aria-hidden="true" />
                <p className="text-sm font-semibold sm:text-base">
                  Sei in coda: posizione <span className="tabular-nums font-bold" data-queue-position>{queuePosition}</span>.
                  Ti assegniamo un tutor appena si libera.
                </p>
              </div>
            )}

            <div className="surface overflow-hidden p-4 sm:p-6">
              {/* Header colorato: saluto + titolo + contatori */}
              <div data-line={ticketAccent} className="shrink-0 rounded-2xl bg-line px-4 py-4 text-line-foreground sm:px-6 sm:py-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold">Ciao, {participant.displayName.charAt(0).toUpperCase() + participant.displayName.slice(1)}</p>
                    <h2 className="display mt-0.5 text-2xl sm:text-3xl">Il tuo giro</h2>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-sm font-bold sm:text-base">
                    <MapPin className="size-4 sm:size-5" aria-hidden="true" />
                    {participant.groupSize}{participant.groupSize === 1 ? ' persona' : ' persone'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 pt-4 sm:px-6 sm:pt-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:text-xs">Percorso assegnato</p>
                <p className="text-sm font-semibold text-muted-foreground">{stops.length} {stops.length === 1 ? 'tappa' : 'tappe'} da completare</p>
              </div>

              <div className="grid gap-5 px-4 pb-5 pt-3 sm:grid-cols-[minmax(0,1fr)_minmax(150px,0.36fr)] sm:items-center sm:px-6 sm:pb-6">
                <div className="min-w-0">
                  <ol className="flex flex-col">
                    {stops.map((stop) => (
                      <li key={stop.slug} className="flex items-center gap-3 py-2.5 sm:gap-4">
                        {/* Badge tappa con il colore del laboratorio */}
                        <Badge stop={stop} />
                        <div className="min-w-0 flex-1">
                          <span className="block text-base font-bold leading-tight text-foreground">{stop.title}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* QR — a destra, centrato verticalmente */}
                <div className="flex flex-col items-center justify-center gap-2 pt-4 sm:pt-0">
                  <div className="flex w-full max-w-[138px] items-center justify-center rounded-xl bg-muted p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qr} alt="Codice del biglietto da mostrare al tutor" className="aspect-square w-full" />
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground">Mostra al tutor</p>
                </div>
              </div>

              {/* Da mostrare al tutor — codice + nome tutor */}
              <div className="grid gap-4 rounded-xl bg-muted px-4 py-4 sm:grid-cols-2 sm:items-center sm:px-5">
                <div className="min-w-0">
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:text-xs">Tutor assegnato</p>
                  {isQueued ? (
                    <p className="text-lg font-bold leading-tight text-muted-foreground">
                      In attesa <span className="tabular-nums text-base" data-queue-position>{queuePosition}</span>ª in coda
                    </p>
                  ) : (
                    <p className="text-lg font-bold leading-tight text-foreground">{tutorName}</p>
                  )}
                </div>
                <div className="border-t border-border pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:text-xs">Il tuo codice</p>
                  <p className="text-xl font-bold tracking-[0.16em] tabular-nums text-foreground">{formatScanCode(participant.scanCode)}</p>
                </div>
              </div>
            </div>

            {/* Nota finale — stile discreto */}
            <p className="mt-3 text-xs leading-snug text-muted-foreground sm:mt-4 sm:text-sm">
              Conserva il link: se ti perdi, torna all'accoglienza.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
