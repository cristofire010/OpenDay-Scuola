import { NextResponse } from 'next/server'
import { getAssignment } from '@/lib/assignments'
import { rateLimit } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/request'
import { createSurveyUnlockToken, SURVEY_UNLOCK_COOKIE } from '@/lib/survey-access'
import { readSurveyMembers } from '@/lib/survey-members'
import {
  cleanSurveyText,
  SURVEY_PREFERENCES,
  validateSurveyRespondent,
  type SurveyPreference,
  type SurveyRespondent,
} from '@/lib/survey'

export const runtime = 'nodejs'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  }
}

export async function POST(request: Request) {
  const ip = await getClientIp()
  const limit = await rateLimit(`survey:${ip}`, 60, 600)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Troppe richieste da questa rete. Riprova tra qualche minuto.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } },
    )
  }

  const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim()
  const sheetsToken = process.env.GOOGLE_SHEETS_TOKEN?.trim()
  if (!sheetsUrl || !sheetsToken) {
    console.error('Google Sheets non configurato: mancano GOOGLE_SHEETS_WEBHOOK_URL o GOOGLE_SHEETS_TOKEN')
    return NextResponse.json(
      { error: 'Il sondaggio non è ancora collegato. Chiedi aiuto all’accoglienza.' },
      { status: 503 },
    )
  }

  let body: { assignmentId?: unknown; respondents?: unknown }
  try {
    const parsed: unknown = await request.json()
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('invalid body')
    body = parsed as typeof body
  } catch {
    return NextResponse.json({ error: 'Richiesta non valida.' }, { status: 400 })
  }

  const assignmentId = typeof body.assignmentId === 'string' ? body.assignmentId : ''
  if (!UUID_PATTERN.test(assignmentId)) {
    return NextResponse.json({ error: 'Biglietto non valido.' }, { status: 400 })
  }

  let assignment: Awaited<ReturnType<typeof getAssignment>>
  try {
    assignment = await getAssignment(assignmentId)
  } catch {
    return NextResponse.json({ error: 'Non siamo riusciti a leggere il biglietto. Riprova.' }, { status: 500 })
  }
  if (!assignment || assignment.participant.completedAt) {
    return NextResponse.json({ error: 'Biglietto non trovato.' }, { status: 404 })
  }

  if (!Array.isArray(body.respondents)) {
    return NextResponse.json({ error: 'Completa il sondaggio per ogni persona del gruppo.' }, { status: 400 })
  }

  const expectedCount = assignment.participant.groupSize
  if (body.respondents.length !== expectedCount) {
    return NextResponse.json(
      { error: `Servono ${expectedCount} risposte, una per persona. Controlla il gruppo e riprova.` },
      { status: 400 },
    )
  }

  const respondents: SurveyRespondent[] = []
  for (const raw of body.respondents) {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      return NextResponse.json({ error: 'Una risposta non è valida. Controlla le schede e riprova.' }, { status: 400 })
    }
    const person = raw as Record<string, unknown>
    const preferenceRaw = typeof person.preference === 'string' ? person.preference : ''
    const respondent: SurveyRespondent = {
      firstName: cleanSurveyText(person.firstName, 40),
      lastName: cleanSurveyText(person.lastName, 40),
      origin: cleanSurveyText(person.origin, 120),
      preference: (SURVEY_PREFERENCES.includes(preferenceRaw as Exclude<SurveyPreference, ''>)
        ? preferenceRaw
        : '') as SurveyPreference,
    }
    const validationError = validateSurveyRespondent(respondent)
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 })
    respondents.push(respondent)
  }

  // La prima scheda deve combaciare con il nome sul biglietto.
  // Sul biglietto puo' esserci solo il nome (campo unico iniziale):
  // in quel caso basta che nome (e cognome, se presente) combaci.
  const leader = respondents[0]
  const ticketName = assignment.participant.displayName.trim().toLocaleLowerCase('it')
  const ticketParts = ticketName.split(/\s+/).filter(Boolean)
  const leaderFirst = leader.firstName.trim().toLocaleLowerCase('it')
  const leaderFull = `${leader.firstName} ${leader.lastName}`.trim().toLocaleLowerCase('it')
  const leaderMatches =
    ticketName === leaderFull ||
    (ticketParts.length === 1 && ticketParts[0] === leaderFirst)
  if (ticketName && !leaderMatches) {
    return NextResponse.json(
      { error: 'La prima scheda deve avere lo stesso nome del biglietto. Controlla nome e cognome.' },
      { status: 400 },
    )
  }

  // Se ci sono i dati scritti in home, tutte le schede devono combaciare.
  const homeMembers = await readSurveyMembers(assignmentId, expectedCount)
  if (homeMembers) {
    const mismatch = respondents.some((person, index) => {
      const member = homeMembers[index]
      return (
        person.firstName.trim().toLocaleLowerCase('it') !== member.firstName.trim().toLocaleLowerCase('it')
        || person.lastName.trim().toLocaleLowerCase('it') !== member.lastName.trim().toLocaleLowerCase('it')
      )
    })
    if (mismatch) {
      return NextResponse.json(
        { error: 'Nome e cognome di una scheda non combaciano con quelli scritti in home. Ricarica la pagina e riprova.' },
        { status: 400 },
      )
    }
  }

  let sheetsResponse: Response
  try {
    sheetsResponse = await fetch(sheetsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: sheetsToken,
        submittedAt: new Date().toISOString(),
        assignmentId,
        scanCode: assignment.participant.scanCode,
        ticketName: assignment.participant.displayName,
        groupSize: expectedCount,
        stationSlugs: assignment.stops.map((stop) => stop.slug),
        respondents: respondents.map((respondent, index) => ({
          position: index + 1,
          firstName: respondent.firstName,
          lastName: respondent.lastName,
          origin: respondent.origin,
          preference: respondent.preference,
          preferenceLabel:
            respondent.preference === 'scienze-applicate'
              ? 'Scienze applicate'
              : respondent.preference === 'tradizionale'
                ? 'Tradizionale'
                : '',
        })),
      }),
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
    })
  } catch (error) {
    console.error('Invio a Google Sheets fallito', error)
    return NextResponse.json(
      { error: 'Non siamo riusciti a inviare il sondaggio. Controlla la connessione e riprova: le risposte restano sul modulo.' },
      { status: 502 },
    )
  }

  const sheetsText = await sheetsResponse.text().catch(() => '')
  let sheetsOk = false
  try {
    const parsed = JSON.parse(sheetsText) as { ok?: unknown }
    sheetsOk = parsed.ok === true
  } catch {
    sheetsOk = false
  }

  if (!sheetsResponse.ok || !sheetsOk) {
    console.error('Google Sheets ha rifiutato le risposte', sheetsResponse.status, sheetsText.slice(0, 200))
    return NextResponse.json(
      { error: 'Non siamo riusciti a inviare il sondaggio. Riprova tra poco: le risposte restano sul modulo.' },
      { status: 502 },
    )
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set(SURVEY_UNLOCK_COOKIE, createSurveyUnlockToken(assignmentId), cookieOptions())
  return response
}
