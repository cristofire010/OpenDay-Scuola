import type { Metadata } from 'next'
import { ShieldCheck } from 'lucide-react'
import { AdminNav } from '@/components/admin/admin-nav'
import { BulletinManager } from '@/components/admin/bulletin-manager'
import { requireRole } from '@/lib/auth'
import { listBulletinMessages } from '@/lib/bulletin'

export const metadata: Metadata = {
  title: 'Bacheca',
  robots: { index: false },
}

export const dynamic = 'force-dynamic'

export default async function BachecaPage() {
  await requireRole('staff', '/admin/bacheca')
  const messages = await listBulletinMessages()

  return (
    <div className="min-h-screen bg-background">
      <AdminNav current="bacheca" />

      <main id="main-content" className="section-shell py-6 sm:py-10 lg:py-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-sm font-bold text-background">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Area riservata
        </p>
        <h1 className="display mt-4 text-[clamp(2rem,3.8vw,3.2rem)]">Bacheca</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Comunicazioni che i tutor leggono nella loro area.
        </p>

        <div className="mt-8">
          <BulletinManager initialMessages={messages} />
        </div>
      </main>
    </div>
  )
}
