import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { AssignmentError, createAssignment } from '@/lib/assignments'
import { MIN_SELECTED_STATIONS } from '@/lib/experiments'
import { DEVICE_COOKIE_NAME } from '@/lib/device'
import { rateLimit } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/request'
import { normalizePersonName, validateGroupMembers } from '@/lib/group-members'
import { createSurveyMembersToken, SURVEY_MEMBERS_COOKIE, surveyMembersCookieOptions } from '@/lib/survey-members'

export const runtime = 'nodejs'

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ .'’\-][\p{L}\p{M}]+)*$/u
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export async function POST(request: Request) {
  // Limite generoso per IP: a scuola molti telefoni condividono lo stesso Wi-Fi.
  const ip = await getClientIp()
  const limit = await rateLimit(`assign:${ip}`, 150, 600)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Troppe richieste da questa rete. Riprova tra qualche minuto o rivolgiti all’accoglienza.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } },
    )
  }

  let body: {
    displayName?: unknown
    lastName?: unknown
    groupMembers?: unknown
    requestedStationSlug?: unknown
    selectedStationSlugs?: unknown
    groupSize?: unknown
  }

  // Il gruppo viene validato dopo: prima servono nome e cognome della prima persona.
  try {
    const parsedBody: unknown = await request.json()
    if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
      return NextResponse.json({ error: 'Richiesta non valida.' }, { status: 400 })
    }
    body = parsedBody as typeof body
  } catch {
    return NextResponse.json({ error: 'Richiesta non valida.' }, { status: 400 })
  }

  const rawDisplayName = typeof body.displayName === 'string'
    ? body.displayName.trim().replace(/\s+/g, ' ')
    : ''
  const displayName = rawDisplayName.length > 0
    ? rawDisplayName.charAt(0).toUpperCase() + rawDisplayName.slice(1)
    : ''

  if (displayName.length > 40 || !NAME_PATTERN.test(displayName)) {
    return NextResponse.json(
      { error: 'Inserisci un nome valido, usando solo lettere, spazi, apostrofi o trattini.' },
      { status: 400 },
    )
  }

  const rawSelection = body.selectedStationSlugs ?? (
    typeof body.requestedStationSlug === 'string' ? [body.requestedStationSlug] : body.requestedStationSlug
  )
  let selectedStationSlugs: string[] | null = null

  if (Array.isArray(rawSelection)) {
    if (
      rawSelection.length < MIN_SELECTED_STATIONS
      || rawSelection.some((slug) => typeof slug !== 'string' || !SLUG_PATTERN.test(slug))
      || new Set(rawSelection).size !== rawSelection.length
    ) {
      return NextResponse.json(
        { error: `Scegli almeno ${MIN_SELECTED_STATIONS} laboratori, senza ripeterli.` },
        { status: 400 },
      )
    }
    selectedStationSlugs = rawSelection
  } else if (rawSelection !== null && rawSelection !== undefined) {
    return NextResponse.json({ error: 'Scelta dei laboratori non valida.' }, { status: 400 })
  }

  const groupSize = body.groupSize === undefined ? 1 : body.groupSize
  if (typeof groupSize !== 'number' || !Number.isInteger(groupSize) || groupSize < 1 || groupSize > 6) {
    return NextResponse.json({ error: 'Il gruppo può avere da una a sei persone.' }, { status: 400 })
  }

  // Nome e cognome di ogni persona del gruppo.
  // La prima persona usa displayName e lastName; le altre arrivano da groupMembers.
  const leaderLastName = normalizePersonName(body.lastName)
  if (leaderLastName && (leaderLastName.length > 40 || !NAME_PATTERN.test(leaderLastName))) {
    return NextResponse.json(
      { error: 'Inserisci un cognome valido, usando solo lettere, spazi, apostrofi o trattini.' },
      { status: 400 },
    )
  }

  let groupMembers: ReturnType<typeof validateGroupMembers> = null
  if (Array.isArray(body.groupMembers)) {
    if (body.groupMembers.length !== groupSize) {
      return NextResponse.json(
        { error: 'Inserisci nome e cognome di tutte le persone del gruppo.' },
        { status: 400 },
      )
    }
    const mapped = body.groupMembers.map((raw, index) => {
      if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return raw
      const person = raw as Record<string, unknown>
      return {
        firstName: index === 0 ? displayName : person.firstName,
        lastName: index === 0 ? leaderLastName : person.lastName,
      }
    })
    groupMembers = validateGroupMembers(mapped, groupSize)
    if (!groupMembers) {
      return NextResponse.json(
        { error: 'Inserisci nome e cognome di tutte le persone del gruppo.' },
        { status: 400 },
      )
    }
  } else if (leaderLastName) {
    // Vecchio client: solo prima persona, senza elenco completo.
    groupMembers = [{ firstName: displayName, lastName: leaderLastName }]
    // Riempi le altre posizioni con vuoti: il sondaggio li chiede all'utente.
    for (let index = 1; index < groupSize; index += 1) {
      groupMembers.push({ firstName: '', lastName: '' })
    }
  } else {
    groupMembers = null
  }

  const leader = groupMembers?.[0]
  const ticketName = leader && leader.lastName ? `${leader.firstName} ${leader.lastName}` : displayName

  const jar = await cookies()
  const deviceId = jar.get(DEVICE_COOKIE_NAME)?.value ?? randomUUID()

  try {
    const assignment = await createAssignment(ticketName, selectedStationSlugs, groupSize, deviceId, groupMembers ?? undefined)
    const response = NextResponse.json({ id: assignment.id }, { status: assignment.existing ? 200 : 201 })
    if (assignment.groupMembers && assignment.groupMembers.length === groupSize) {
      response.cookies.set(
        SURVEY_MEMBERS_COOKIE,
        createSurveyMembersToken(assignment.id, assignment.groupMembers),
        surveyMembersCookieOptions(),
      )
    }
    response.cookies.set(DEVICE_COOKIE_NAME, deviceId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    return response
  } catch (error) {
    if (error instanceof AssignmentError) {
      const status = error.code === 'INVALID'
        ? 400
        : error.code === 'NOT_FOUND'
          ? 404
          : error.code === 'DEVICE_LIMIT'
            ? 429
            : error.code === 'BUSY'
              ? 503
              : 409
      return NextResponse.json(
        { error: error.message, code: error.code },
        {
          status,
          headers: error.code === 'BUSY' ? { 'Retry-After': '2' } : undefined,
        },
      )
    }

    console.error('createAssignment fallita', error)
    return NextResponse.json(
      { error: 'Non siamo riusciti a completare l’assegnazione. Riprova tra un momento.' },
      { status: 500 },
    )
  }
}
