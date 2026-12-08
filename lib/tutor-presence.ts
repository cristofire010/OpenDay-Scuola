import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { openDayTutorAccounts } from '@/lib/db/schema'

/**
 * Quanto vale un segnale di vita: la pagina tutor manda un heartbeat ogni 25 secondi,
 * quindi con 90 secondi bastano due battiti persi prima di risultare offline.
 */
export const TUTOR_ONLINE_WINDOW_SECONDS = 90

/** Online = attivo con heartbeat recente. Senza heartbeat (o spento) è offline. */
export function isTutorOnline(lastSeenAt: Date | null | undefined) {
  if (!lastSeenAt) return false
  return Date.now() - lastSeenAt.getTime() <= TUTOR_ONLINE_WINDOW_SECONDS * 1000
}

/** Registra che la pagina del tutor è aperta. Restituisce se era già online. */
export async function touchTutorPresence(tutorId: string) {
  const rows = await db
    .select({ lastSeenAt: openDayTutorAccounts.lastSeenAt })
    .from(openDayTutorAccounts)
    .where(eq(openDayTutorAccounts.id, tutorId))
    .limit(1)

  const wasOnline = isTutorOnline(rows[0]?.lastSeenAt ?? null)

  await db
    .update(openDayTutorAccounts)
    .set({ lastSeenAt: new Date() })
    .where(eq(openDayTutorAccounts.id, tutorId))

  return { wasOnline }
}
