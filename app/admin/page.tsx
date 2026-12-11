import type { Metadata } from 'next'
import { KeyRound, ShieldCheck } from 'lucide-react'
import { AdminNav } from '@/components/admin/admin-nav'
import { SharedTutorPassword } from '@/components/admin/shared-tutor-password'
import { TutorAccountsManager } from '@/components/admin/tutor-accounts-manager'
import { requireRole } from '@/lib/auth'
import { listTutorAccounts } from '@/lib/tutor-accounts'
import { getSharedTutorPasswordState } from '@/lib/tutor-settings'
import { isTutorOnline } from '@/lib/tutor-presence'

export const metadata: Metadata = {
  title: 'Accessi tutor',
  robots: { index: false },
}

export const dynamic = 'force-dynamic'
export default async function AdminPage() {
  await requireRole('staff', '/admin')
  const accounts = await listTutorAccounts()
  const sharedPassword = await getSharedTutorPasswordState()

  const serialized = accounts.map((account) => ({
    ...account,
    online: isTutorOnline(account.lastSeenAt),
    lastLoginAt: account.lastLoginAt ? account.lastLoginAt.toISOString() : null,
    lastSeenAt: account.lastSeenAt ? account.lastSeenAt.toISOString() : null,
    createdAt: account.createdAt.toISOString(),
  }))

  return (
    <div className="min-h-screen bg-background">
      <AdminNav current="accessi" />

      <main id="main-content" className="section-shell py-6 sm:py-10 lg:py-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-sm font-bold text-background">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Area riservata
        </p>
        <h1 className="display mt-4 text-[clamp(2rem,3.8vw,3.2rem)]">Accessi tutor</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Crea gli account, cambia le password e gestisci chi è in servizio.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <KeyRound className="size-4" aria-hidden="true" />
          Un tutor con la pagina chiusa risulta offline e non riceve gruppi.
        </p>

        <div className="mt-8">
          <SharedTutorPassword initialState={sharedPassword} />
        </div>

        <div className="mt-10">
          <TutorAccountsManager accounts={serialized} />
        </div>
      </main>
    </div>
  )
}
