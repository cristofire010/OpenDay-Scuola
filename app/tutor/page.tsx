import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Brand } from '@/components/brand'
import { LogoutButton } from '@/components/auth/logout-button'
import { BulletinBoard } from '@/components/tutor/bulletin-board'
import { TutorBoard } from '@/components/tutor/tutor-board'
import { TutorPresence } from '@/components/tutor/tutor-presence'
import { requireRole } from '@/lib/auth'
import { getTutorAccount, listTutorAccounts } from '@/lib/tutor-accounts'

export const metadata: Metadata = {
  title: 'Area tutor',
  robots: { index: false },
}

export const dynamic = 'force-dynamic'

export default async function TutorPage() {
  const session = await requireRole('tutor', '/tutor')

  let tutors: Array<{ name: string; role: string }> = []
  let identity: { name: string; role: string } | undefined

  if (session.role === 'tutor') {
    const account = session.tutorId ? await getTutorAccount(session.tutorId) : null
    if (!account || !account.active) {
      redirect('/accesso?next=%2Ftutor')
    }

    identity = { name: account.displayName, role: 'Tutor' }
    tutors = [{ name: account.displayName, role: 'Tutor' }]
  } else {
    const accounts = await listTutorAccounts()
    tutors = accounts
      .filter((account) => account.active)
      .map((account) => ({ name: account.displayName, role: 'Tutor' }))
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="section-shell flex h-[72px] items-center justify-between gap-4">
          <Brand />
          <div className="flex items-center gap-2">
            {identity && <TutorPresence />}
            <LogoutButton />
          </div>
        </div>
      </header>
      <main id="main-content" className="section-shell py-8 sm:py-10">
        <h1 className="display text-3xl sm:text-4xl">{identity ? `Ciao, ${identity.name.split(' ')[0]}` : 'Il tuo gruppo'}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {identity ? 'I tuoi gruppi e le tappe del giro.' : 'Scegli un tutor per vedere i suoi gruppi.'}
        </p>
        <div className="mt-8">
          <TutorBoard tutors={tutors} identity={identity} />
        </div>
        <div className="mt-12">
          <BulletinBoard canPublish={session.role === 'staff'} />
        </div>
      </main>
    </div>
  )
}
