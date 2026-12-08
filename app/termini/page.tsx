import Link from 'next/link'

export const metadata = {
  title: 'Termini e condizioni',
}

export default function TerminiPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground">
        ← Torna alla home
      </Link>
      <h1 className="display mt-6 text-3xl sm:text-4xl">Termini e condizioni</h1>
      <p className="mt-2 text-sm text-muted-foreground">Ultimo aggiornamento: 8 dicembre 2026</p>

      <section className="mt-8 space-y-4 text-base leading-relaxed">
        <h2 className="display-sm text-xl">Uso del servizio</h2>
        <p>
          OpenVolta è uno strumento per organizzare le visite ai laboratori durante l’open day della
          scuola. Usandolo accetti di inserire dati veritieri e di non disturbare il regolare svolgimento
          dell’evento.
        </p>

        <h2 className="display-sm text-xl">Account staff e tutor</h2>
        <p>
          Le credenziali sono personali. Lo staff è responsabile della custodia di username e password e
          della corretta gestione degli account tutor. Condividere le credenziali non è consentito.
        </p>

        <h2 className="display-sm text-xl">Fotocamera</h2>
        <p>
          Lo scanner QR richiede l’accesso alla fotocamera. L’accesso è facoltativo: in alternativa è
          possibile inserire il codice manualmente. I fotogrammi vengono elaborati solo sul dispositivo.
        </p>

        <h2 className="display-sm text-xl">Disponibilità</h2>
        <p>
          Il servizio è fornito “così com’è”, senza garanzie di disponibilità continua. L’organizzazione
          può sospendere o modificare il servizio in qualsiasi momento.
        </p>

        <h2 className="display-sm text-xl">Limitazione di responsabilità</h2>
        <p>
          L’organizzazione non è responsabile per danni derivanti dall’uso del servizio, dalla perdita del
          biglietto o dall’indisponibilità temporanea della rete.
        </p>

        <h2 className="display-sm text-xl">Modifiche</h2>
        <p>
          I presenti termini possono essere aggiornati. Le modifiche entrano in vigore dalla pubblicazione
          su questa pagina.
        </p>
      </section>
    </main>
  )
}