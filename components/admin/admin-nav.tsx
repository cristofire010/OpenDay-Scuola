import Link from 'next/link'
import { KeyRound, Megaphone, UsersRound } from 'lucide-react'
import { Brand } from '@/components/brand'
import { LogoutButton } from '@/components/auth/logout-button'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type AdminSection = 'accessi' | 'bacheca' | 'gruppi'

const links: Array<{
  id: AdminSection
  href: string
  label: string
  icon: typeof KeyRound
}> = [
  { id: 'accessi', href: '/admin', label: 'Accessi tutor', icon: KeyRound },
  { id: 'bacheca', href: '/admin/bacheca', label: 'Bacheca', icon: Megaphone },
  { id: 'gruppi', href: '/admin/gruppi', label: 'Gruppi', icon: UsersRound },
]

/**
 * Intestazione admin: su telefono il marchio e il pulsante Esci
 * stanno in alto. I collegamenti alle sezioni stanno sotto
 * e scorrono in orizzontale se non entrano.
 */
export function AdminNav({ current }: { current: AdminSection }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="section-shell flex h-16 items-center justify-between gap-3 sm:h-[72px]">
        <Brand className="shrink-0" />
        <LogoutButton redirectTo="/admin/accesso" className="h-11 shrink-0 rounded-lg px-3" />
      </div>

      <nav aria-label="Sezioni amministrazione" className="section-shell pb-3 sm:pb-4">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {links.map((link) => {
            const Icon = link.icon
            const isCurrent = current === link.id
            return (
              <Button
                key={link.id}
                nativeButton={false}
                render={<Link href={link.href} />}
                variant={isCurrent ? 'outline' : 'ghost'}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'h-11 shrink-0 rounded-full px-4 text-base font-bold',
                  isCurrent && 'border-foreground bg-foreground/5',
                )}
              >
                <Icon aria-hidden="true" />
                {link.label}
              </Button>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
