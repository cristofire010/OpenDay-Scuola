import { NextResponse } from 'next/server'
import { guardApi } from '@/lib/auth'
import { setAllTutorAccountsActive } from '@/lib/tutor-accounts'
import { promoteQueuedGroups, reassignTutorGroups } from '@/lib/assignments'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Attiva o disattiva tutti i tutor insieme. Usato dal pulsante dell'area admin. */
export async function PATCH(request: Request) {
  const denied = await guardApi('staff')
  if (denied) return denied

  let body: { active?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Richiesta non valida.' }, { status: 400 })
  }

  if (typeof body.active !== 'boolean') {
    return NextResponse.json({ error: 'Indica se attivare o disattivare i tutor.' }, { status: 400 })
  }

  const active = body.active

  try {
    const result = await setAllTutorAccountsActive(active)

    if (!active) {
      // Disattivare tutti lascia i gruppi appesi ai tutor: tornano in coda o
      // vengono assegnati a chi resta disponibile.
      for (const name of result.changedNames) {
        await reassignTutorGroups(name).catch((error) => {
          console.error('Riassegnazione dei gruppi del tutor non riuscita', error)
        })
      }
    } else {
      // Con tutti i tutor di nuovo attivi la coda può avanzare subito.
      await promoteQueuedGroups().catch((error) => {
        console.error('Avanzamento della coda dopo la riattivazione non riuscito', error)
      })
    }

    return NextResponse.json({ active, updated: result.updated })
  } catch (error) {
    console.error('Aggiornamento di tutti gli account tutor non riuscito', error)
    return NextResponse.json({ error: 'Non siamo riusciti a salvare le modifiche.' }, { status: 500 })
  }
}
