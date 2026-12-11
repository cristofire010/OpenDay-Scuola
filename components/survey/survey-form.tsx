'use client'

import { useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { Brand } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  SURVEY_PREFERENCE_LABELS,
  SURVEY_PREFERENCES,
  validateSurveyRespondent,
  type SurveyPreference,
  type SurveyRespondent,
} from '@/lib/survey'
import {
  formatSurveySchool,
  searchSurveySchools,
} from '@/lib/survey-schools'
import type { GroupMemberName } from '@/lib/group-members'

const emptyRespondent = (): SurveyRespondent => ({
  firstName: '',
  lastName: '',
  origin: '',
  preference: '',
})

// Il nome arriva gia' scritto dalla home.
// Se contiene piu' parole, l'ultima e' il cognome e le altre sono il nome.
// Se contiene una parola sola, finisce nel campo Nome e il cognome resta libero.
function splitTicketName(ticketName: string): { firstName: string; lastName: string } {
  const parts = ticketName.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean)
  if (parts.length >= 2) {
    return { firstName: parts.slice(0, -1).join(' '), lastName: parts[parts.length - 1] }
  }
  return { firstName: parts[0] ?? '', lastName: '' }
}

export function SurveyForm({
  assignmentId,
  groupSize,
  ticketName,
  members = null,
}: {
  assignmentId: string
  groupSize: number
  ticketName: string
  members?: GroupMemberName[] | null
}) {
  const router = useRouter()
  const hasMembers = Boolean(members && members.length === groupSize)
  const ticketLeader = splitTicketName(ticketName)
  const [respondents, setRespondents] = useState<SurveyRespondent[]>(() => {
    if (hasMembers && members) {
      return Array.from({ length: groupSize }, (_, index) => ({
        ...emptyRespondent(),
        firstName: members[index]?.firstName ?? '',
        lastName: members[index]?.lastName ?? '',
      }))
    }
    const leader = splitTicketName(ticketName)
    return Array.from({ length: groupSize }, (_, index) =>
      index === 0
        ? { ...emptyRespondent(), firstName: leader.firstName, lastName: leader.lastName }
        : emptyRespondent(),
    )
  })

  // Campi gia' scritti in home: non si possono cambiare.
  // Con i dati della home (members) vale per tutte le schede.
  // Senza (vecchi biglietti), vale solo il nome della prima scheda,
  // e il cognome solo se era gia' nel nome del biglietto.
  function isFirstLocked(index: number) {
    return hasMembers || index === 0
  }
  function isLastLocked(index: number) {
    return hasMembers || (index === 0 && ticketLeader.lastName.length > 0)
  }
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [originFocus, setOriginFocus] = useState<number | null>(null)
  const originTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())

  // Suggerimenti per la scuola: menu a tendina con autocompletamento.
  // Il campo resta libero: se la scuola non e' in elenco, si puo' scrivere a mano.
  const suggestionsByIndex = useMemo(() => {
    const map = new Map<number, ReturnType<typeof searchSurveySchools>>()
    respondents.forEach((person, index) => {
      if (originFocus === index) {
        map.set(index, searchSurveySchools(person.origin))
      }
    })
    return map
  }, [originFocus, respondents])

  function scheduleOriginBlur(index: number) {
    const existing = originTimers.current.get(index)
    if (existing) clearTimeout(existing)
    const timer = setTimeout(() => setOriginFocus((current) => (current === index ? null : current)), 150)
    originTimers.current.set(index, timer)
  }

  function updateRespondent(index: number, field: keyof SurveyRespondent, value: string) {
    setError(null)
    setRespondents((current) =>
      current.map((person, personIndex) =>
        personIndex === index ? { ...person, [field]: value } : person,
      ),
    )
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    const cleaned = respondents.map((person) => ({
      firstName: person.firstName.trim().replace(/\s+/g, ' '),
      lastName: person.lastName.trim().replace(/\s+/g, ' '),
      origin: person.origin.trim().replace(/\s+/g, ' '),
      preference: person.preference,
    }))

    for (const [index, person] of cleaned.entries()) {
      const validationError = validateSurveyRespondent(person)
      if (validationError) {
        setError(`Scheda ${index + 1}: ${validationError}`)
        return
      }
    }

    const firstFullName = `${cleaned[0].firstName} ${cleaned[0].lastName}`.trim().toLocaleLowerCase('it')
    const ticketFullName = ticketName.trim().toLocaleLowerCase('it')
    const ticketParts = ticketFullName.split(/\s+/).filter(Boolean)
    const leaderFirstOnly = cleaned[0].firstName.trim().toLocaleLowerCase('it')
    const ticketMatches =
      firstFullName === ticketFullName ||
      (ticketParts.length === 1 && ticketParts[0] === leaderFirstOnly)
    if (!ticketMatches) {
      setError('Nome e cognome di una scheda non combaciano con quelli scritti in home. Ricarica la pagina oppure chiedi aiuto all’accoglienza.')
      return
    }

    setPending(true)
    try {
      const response = await fetch('/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId, respondents: cleaned }),
      })
      const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null
      if (!response.ok || !result?.ok) {
        setError(result?.error ?? 'Non siamo riusciti a inviare il sondaggio. Riprova.')
        setPending(false)
        return
      }
      router.push(`/assegnazione/${assignmentId}`)
      router.refresh()
    } catch {
      setError('Connessione non riuscita. Controlla internet e riprova: le risposte restano sul modulo.')
      setPending(false)
    }
  }

  return (
    <div className="min-h-screen bg-foreground text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-[820px] flex-col px-4 py-4 sm:px-8 sm:py-6">
        <header className="flex items-center justify-between gap-4 rounded-full border border-background/15 bg-background/10 px-4 py-2 text-background backdrop-blur-md">
          <Brand tone="light" />
          <span className="rounded-full border border-background/25 px-3.5 py-1.5 text-sm font-bold">
            {groupSize} {groupSize === 1 ? 'persona' : 'persone'}
          </span>
        </header>

        <main id="main-content" className="flex-1 py-8">
          <section className="rounded-3xl border border-white/40 bg-background/95 p-6 shadow-2xl shadow-black/30 sm:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Ultimo passaggio prima del biglietto
            </p>
            <h1 className="display mt-3 text-[clamp(2rem,7vw,3.5rem)] leading-none">Completa il sondaggio</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed">
              Compila una scheda per ogni persona del gruppo. Alla fine inviamo le risposte e apriamo il biglietto.
            </p>

            <form className="mt-8 flex flex-col gap-6" onSubmit={submit} noValidate>
              {respondents.map((person, index) => (
                <fieldset
                  key={index}
                  className="rounded-2xl border border-input bg-card p-5 sm:p-6"
                >
                  <legend className="px-2 text-base font-bold">
                    Scheda {index + 1}
                    {hasMembers || index === 0 ? (
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        — nome e cognome vengono già dalla home e non si possono cambiare
                      </span>
                    ) : null}
                  </legend>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={`survey-first-${index}`}>Nome</Label>
                      <Input
                        id={`survey-first-${index}`}
                        value={person.firstName}
                        onChange={(event) => updateRespondent(index, 'firstName', event.target.value)}
                        placeholder="Nome"
                        autoComplete={index === 0 ? 'given-name' : 'off'}
                        maxLength={40}
                        required
                        disabled={isFirstLocked(index)}
                        readOnly={isFirstLocked(index)}
                        aria-readonly={isFirstLocked(index) || undefined}
                        className={
                          isFirstLocked(index)
                            ? 'h-12 rounded-lg border-input bg-muted px-4 text-base font-semibold text-muted-foreground disabled:opacity-100'
                            : 'h-12 rounded-lg border-input bg-background px-4 text-base'
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={`survey-last-${index}`}>Cognome</Label>
                      <Input
                        id={`survey-last-${index}`}
                        value={person.lastName}
                        onChange={(event) => updateRespondent(index, 'lastName', event.target.value)}
                        placeholder="Cognome"
                        autoComplete={index === 0 ? 'family-name' : 'off'}
                        maxLength={40}
                        required
                        disabled={isLastLocked(index)}
                        readOnly={isLastLocked(index)}
                        aria-readonly={isLastLocked(index) || undefined}
                        className={
                          isLastLocked(index)
                            ? 'h-12 rounded-lg border-input bg-muted px-4 text-base font-semibold text-muted-foreground disabled:opacity-100'
                            : 'h-12 rounded-lg border-input bg-background px-4 text-base'
                        }
                      />
                    </div>
                  </div>

                  <div className="relative flex flex-col gap-2">
                    <Label htmlFor={`survey-origin-${index}`}>Scuola di provenienza</Label>
                    <Input
                      id={`survey-origin-${index}`}
                      value={person.origin}
                      onChange={(event) => updateRespondent(index, 'origin', event.target.value)}
                      onFocus={() => setOriginFocus(index)}
                      onBlur={() => scheduleOriginBlur(index)}
                      placeholder="Inizia a scrivere: es. Michetti, oppure scrivi la tua scuola"
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={120}
                      role="combobox"
                      aria-expanded={(suggestionsByIndex.get(index)?.length ?? 0) > 0}
                      aria-controls={`survey-origin-list-${index}`}
                      aria-autocomplete="list"
                      required
                      className="h-12 rounded-lg border-input bg-background px-4 text-base"
                    />
                    {originFocus === index && (suggestionsByIndex.get(index)?.length ?? 0) > 0 ? (
                      <ul
                        id={`survey-origin-list-${index}`}
                        role="listbox"
                        className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border border-input bg-background shadow-xl"
                      >
                        {suggestionsByIndex.get(index)!.map((school) => (
                          <li key={`${school.comune}-${school.nome}`}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={false}
                              onMouseDown={(event) => {
                                event.preventDefault()
                                updateRespondent(index, 'origin', formatSurveySchool(school))
                                setOriginFocus(null)
                              }}
                              className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-base hover:bg-muted"
                            >
                              <span>
                                <span className="font-bold">{school.comune}</span>
                                <span className="text-muted-foreground"> — {school.nome}</span>
                              </span>
                              <span className="shrink-0 rounded-full border border-input px-2 py-0.5 text-xs font-bold text-muted-foreground">
                                Media
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <p className="text-sm text-muted-foreground">
                      Scegli dall’elenco oppure scrivi a mano se la tua scuola non è presente.
                    </p>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    <span className="text-sm font-bold">
                      Preferenza di indirizzo{' '}
                      <span className="font-normal text-muted-foreground">(facoltativa)</span>
                    </span>
                    <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={`Preferenza di indirizzo, scheda ${index + 1}`}>
                      {SURVEY_PREFERENCES.map((preference) => {
                        const selected = person.preference === preference
                        return (
                          <label
                            key={preference}
                            className={
                              selected
                                ? 'flex cursor-pointer items-center gap-3 rounded-xl border-2 border-primary bg-primary/10 px-4 py-3 text-base font-bold'
                                : 'flex cursor-pointer items-center gap-3 rounded-xl border border-input bg-background px-4 py-3 text-base font-bold hover:border-primary/60'
                            }
                          >
                            <input
                              type="radio"
                              name={`preference-${index}`}
                              value={preference}
                              checked={selected}
                              onChange={() => updateRespondent(index, 'preference', preference)}
                              className="size-4 accent-primary"
                            />
                            {SURVEY_PREFERENCE_LABELS[preference]}
                          </label>
                        )
                      })}
                    </div>
                  </div>
                </fieldset>
              ))}

              {error && (
                <p role="alert" className="rounded-lg bg-destructive/10 p-4 text-base text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" size="lg" disabled={pending} className="h-14 w-full rounded-xl text-base font-bold">
                {pending ? (
                  <>
                    <LoaderCircle className="animate-spin" aria-hidden="true" />
                    Invio le risposte…
                  </>
                ) : (
                  <>
                    Invia e apri il biglietto
                    <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </>
                )}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Se l’invio non riesce, le risposte restano su questa pagina. Puoi riprovare senza ricominciare.
              </p>
            </form>
          </section>
        </main>
      </div>
    </div>
  )
}
