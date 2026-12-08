import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { openDayStations, openDayTutorAccounts } from '@/lib/db/schema'
import { isMandatorySlug, MIN_SELECTED_STATIONS } from '@/lib/experiments'

type Queryable = Pick<typeof db, 'select'>

export type ValidGroupStation = { slug: string; code: string; title: string }

export type GroupRouteResult =
  | { ok: true; stations: ValidGroupStation[] }
  | { ok: false; error: string }

export type GroupTutorResult =
  | { ok: true; tutorName: string | null }
  | { ok: false; error: string }

const MIN_ROUTE_ERROR = `Scegli almeno ${MIN_SELECTED_STATIONS} laboratori: la tappa finale non conta.`

/**
 * Percorso di un gruppo creato o modificato dalla regia.
 * Scarta le tappe duplicate, rifiuta con un errore leggibile le tappe inesistenti e
 * applica lo stesso minimo di laboratori della scelta pubblica (la tappa finale non
 * conta, perché viene aggiunta sempre in fondo al giro).
 */
export async function validateGroupRoute(
  raw: unknown,
  database: Queryable = db,
): Promise<GroupRouteResult> {
  if (!Array.isArray(raw)) return { ok: false, error: MIN_ROUTE_ERROR }

  const slugs: string[] = []
  for (const value of raw) {
    if (typeof value !== 'string') continue
    const slug = value.trim()
    if (slug && !slugs.includes(slug)) slugs.push(slug)
  }

  if (slugs.filter((slug) => !isMandatorySlug(slug)).length < MIN_SELECTED_STATIONS) {
    return { ok: false, error: MIN_ROUTE_ERROR }
  }

  const rows = await database
    .select({
      slug: openDayStations.slug,
      code: openDayStations.stationCode,
      title: openDayStations.title,
    })
    .from(openDayStations)
    .where(inArray(openDayStations.slug, slugs))

  const bySlug = new Map(rows.map((row) => [row.slug, row]))
  const unknown = slugs.filter((slug) => !bySlug.has(slug))
  if (unknown.length > 0) {
    return { ok: false, error: `Tappa inesistente: ${unknown.join(', ')}.` }
  }

  return { ok: true, stations: slugs.map((slug) => bySlug.get(slug) as ValidGroupStation) }
}

/** Il tutor indicato dalla regia deve esistere davvero fra gli account tutor. */
export async function validateGroupTutor(
  raw: unknown,
  database: Queryable = db,
): Promise<GroupTutorResult> {
  if (raw === null || raw === undefined || raw === '') return { ok: true, tutorName: null }
  if (typeof raw !== 'string') return { ok: false, error: 'Nome tutor non valido.' }

  const name = raw.trim()
  if (!name) return { ok: true, tutorName: null }

  const rows = await database
    .select({ name: openDayTutorAccounts.displayName })
    .from(openDayTutorAccounts)
    .where(eq(openDayTutorAccounts.displayName, name))
    .limit(1)

  if (rows.length === 0) {
    return { ok: false, error: `Il tutor “${name}” non esiste.` }
  }

  return { ok: true, tutorName: rows[0].name }
}
