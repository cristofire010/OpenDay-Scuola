import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getTutorAccount } from '@/lib/tutor-accounts'
import { TUTOR_ONLINE_WINDOW_SECONDS, touchTutorPresence } from '@/lib/tutor-presence'
import { promoteQueuedGroups } from '@/lib/assignments'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Heartbeat della pagina tutor: dice alla regia che quel telefono è acceso,
 * connesso e con la sessione del tutor aperta. Senza heartbeat il tutor è offline
 * e non riceve nuovi gruppi.
 */
export async function POST() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Accesso richiesto.' }, { status: 401 })

  if (session.role !== 'tutor' || !session.tutorId) {
    return NextResponse.json({ online: false, role: session.role })
  }

  const account = await getTutorAccount(session.tutorId)
  if (!account || !account.active) {
    return NextResponse.json({ error: 'Account disattivato. Chiedi alla regia.' }, { status: 401 })
  }

  const { wasOnline } = await touchTutorPresence(account.id)

  // Tornando online il tutor può servire subito il primo gruppo in coda.
  if (!wasOnline) {
    await promoteQueuedGroups().catch((error) => {
      console.error('Avanzamento della coda dopo il ritorno online non riuscito', error)
    })
  }

  return NextResponse.json(
    { online: true, windowSeconds: TUTOR_ONLINE_WINDOW_SECONDS },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
