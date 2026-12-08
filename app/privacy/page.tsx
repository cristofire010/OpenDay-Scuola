import Link from 'next/link'
import { Brand } from '@/components/brand'

export const metadata = {
  title: 'Privacy',
}

export default function PrivacyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground">
        ← Torna alla home
      </Link>
      <h1 className="display mt-6 text-3xl sm:text-4xl">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Ultimo aggiornamento: 8 dicembre 2026</p>

      <section className="mt-8 space-y-4 text-base leading-relaxed">
        <h2 className="display-sm text-xl">Cosa raccogliamo</h2>
        <p>
          OpenVolta raccoglie solo i dati necessari all’open day. Per i partecipanti: il nome inserito
          (e i nomi delle persone del gruppo), le tappe scelte, il tutor assegnato, il codice del biglietto
          e il dispositivo (cookie tecnico). Per i tutor e lo staff: nome visualizzato, nome utente e
          password (conservata in forma cifrata), attività (accessi, gruppi assegnati, arrivi segnati).
        </p>

        <h2 className="display-sm text-xl">Cosa non raccogliamo</h2>
        <p>
          Non raccogliamo email, numeri di telefono, posizione geografica (la geolocalizzazione è
          disattivata) né immagini. La fotocamera viene usata solo dallo scanner QR dell’area tutor, in
          locale sul dispositivo: i fotogrammi non vengono salvati né trasmessi.
        </p>

        <h2 className="display-sm text-xl">Cookie e archiviazione locale</h2>
        <p>
          Usiamo un cookie tecnico per ricordare il biglietto su questo dispositivo e il localStorage per
          ricordare il consenso ai cookie. Non usiamo cookie di profilazione o pubblicità.
        </p>

        <h2 className="display-sm text-xl">Servizi di terze parti</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong>Google Fonts</strong> (Archivo, Atkinson Hyperlegible): i font sono caricati da Google, che può registrare l’indirizzo IP del browser.</li>
          <li><strong>Vercel Analytics</strong> (solo in produzione): statistiche anonime di navigazione (pagine visitate, dispositivo, paese approssimativo). Nessun dato personale.</li>
          <li><strong>Neon (PostgreSQL)</strong>: i dati dell’evento sono conservati su database gestito da Neon, in Europa.</li>
          <li><strong>Cloudflare</strong>: il tunnel HTTPS usato per i test espone il sito tramite Cloudflare; in produzione il traffico può transitare su Cloudflare.</li>
        </ul>

        <h2 className="display-sm text-xl">Conservazione e cancellazione</h2>
        <p>
          I dati dell’open day sono conservati per la durata dell’evento e un breve periodo successivo per
          l’archivio. Lo staff può svuotare l’archivio in qualsiasi momento. Per richiedere la
          cancellazione dei propri dati contatta l’organizzazione dell’open day.
        </p>

        <h2 className="display-sm text-xl">Minori</h2>
        <p>
          OpenVolta è pensato per studenti e famiglie durante l’open day. I dati raccolti sono minimi e
          non vengono usati per profilazione. I partecipanti minorenni dovrebbero usare il servizio con il
          supporto di un adulto.
        </p>

        <h2 className="display-sm text-xl">Contatti</h2>
        <p>Per domande sulla privacy scrivi all’organizzazione dell’open day della scuola.</p>
      </section>
    </main>
  )
}