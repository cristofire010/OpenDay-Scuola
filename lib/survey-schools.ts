// Elenco scuole nel raggio road/linea d'aria utile dal Liceo Scientifico
// "A. Volta" di Francavilla al Mare, verificato su schede ufficiali
// Scuola in Chiaro / MIM e sugli elenchi UST Chieti-Pescara 2025/26.
// Raggruppato per comune, ordinato in senso orario attorno a Francavilla.
// La lista e' solo un suggerimento per autocompletare: il campo resta libero
// per scuole non presenti (inserimento custom).

export type SurveySchool = {
  comune: string
  nome: string
  tipo: 'Media' | 'Superiore'
}

const media = (comune: string, nome: string): SurveySchool => ({
  comune,
  nome,
  tipo: 'Media',
})

const superiore = (comune: string, nome: string): SurveySchool => ({
  comune,
  nome,
  tipo: 'Superiore',
})

export const SURVEY_SCHOOLS: SurveySchool[] = [
  // Francavilla al Mare (sede)
  media('Francavilla al Mare', 'S.M. "F. P. Michetti"'),
  media('Francavilla al Mare', 'S.M. "F. Masci"'),
  superiore('Francavilla al Mare', 'Liceo Scientifico "A. Volta"'),
  superiore('Francavilla al Mare', 'Liceo Classico "A. Volta"'),
  superiore('Francavilla al Mare', 'Istituto Superiore "A. Volta" (altro indirizzo)'),
  superiore('Francavilla al Mare', 'Istituti Pitagora — tecnico e professionale (paritario)'),

  // San Giovanni Teatino e Chieti
  media('San Giovanni Teatino', 'S.M. "G. Galilei" (I.C. San Giovanni Teatino)'),
  media('Chieti', 'S.M. "G. Chiarini – De Lollis" (I.C. Chieti 1)'),
  media('Chieti', 'S.M. "Vicentini – Della Porta" (I.C. Chieti 2)'),
  media('Chieti', 'S.M. "Antonelli" (I.C. Chieti 3)'),
  media('Chieti', 'S.M. "Mezzanotte – Ortiz" (I.C. Chieti 4)'),
  media('Chieti', 'S.M. "G. B. Vico" (Convitto Nazionale)'),
  superiore('Chieti', 'Liceo Scientifico Statale "F. Masci"'),
  superiore('Chieti', 'Liceo Classico "G. B. Vico" (Convitto Nazionale)'),
  superiore('Chieti', 'Liceo Artistico "Nicola da Guardiagrele" — sede di Chieti'),
  superiore('Chieti', 'Liceo Statale "I. Gonzaga"'),
  superiore('Chieti', 'IIS "Luigi di Savoia" — Liceo Scientifico'),
  superiore('Chieti', 'IIS "Luigi di Savoia" — Tecnico Tecnologico'),
  superiore('Chieti', 'IIS "U. Pomilio – Galiani – De Sterlich" (tecnico e tecnologico)'),
  superiore('Chieti', 'Istituti "Nikola Tesla" (paritario, superiore)'),

  // Pescara
  media('Pescara', 'S.M. "Foscolo-Fermi" (I.C. Pescara 1)'),
  media('Pescara', 'S.M. "Vittoria Colonna" (I.C. Pescara 2)'),
  media('Pescara', 'S.M. "G. Mazzini" (I.C. Pescara 3)'),
  media('Pescara', 'S.M. "Michetti-Pascoli" (I.C. Pescara 4)'),
  media('Pescara', 'S.M. "G. Rossetti" (I.C. Pescara 5)'),
  media('Pescara', 'S.M. "B. Croce" (I.C. Pescara 6)'),
  media('Pescara', 'S.M. "Antonelli" (I.C. Pescara 7)'),
  media('Pescara', 'S.M. "D. Tinozzi" (I.C. Pescara 8)'),
  media('Pescara', 'S.M. "Virgilio" (I.C. Pescara 9)'),
  media('Pescara', 'S.M. "Carducci-Montale" (I.C. Pescara 10)'),
  media('Pescara', 'Scuola Secondaria paritaria di I grado "Nostra Signora"'),
  media('Pescara', 'Scuola Secondaria di I grado "Maior" (paritaria)'),
  media('Pescara', 'Scuola Media Paritaria "Pitagora"'),
  superiore('Pescara', 'Liceo Scientifico "A. Volta" (IIS di Pescara)'),
  superiore('Pescara', 'ITI "A. Volta" (IIS di Pescara)'),
  superiore('Pescara', 'ITC-ITT-ITG "T. Acerbo"'),
  superiore('Pescara', 'ITC-ITT-ITG "Aterno-Manthonè"'),
  superiore('Pescara', 'IPSIA "Di Marzio-Michetti"'),
  superiore('Pescara', 'IPSSEOA "Filippo De Cecco" (alberghiero)'),
  superiore('Pescara', 'Liceo Artistico Musicale Coreutico "Misticoni-Bellisario"'),
  superiore('Pescara', 'Liceo Classico "Gabriele D\'Annunzio"'),
  superiore('Pescara', 'Liceo "G. Marconi"'),
  superiore('Pescara', 'Liceo Scientifico "L. da Vinci"'),
  superiore('Pescara', 'Liceo Scientifico "G. Galilei"'),
  superiore('Pescara', 'Istituti "Maior" — licei paritari'),
  superiore('Pescara', 'Istituti Pitagora "B. Pascal" (paritario)'),
  superiore('Pescara', 'Istituto Mecenate (paritario)'),

  // Montesilvano e comuni a nord
  media('Montesilvano', 'S.M. "Troiano Delfico"'),
  media('Montesilvano', 'S.M. "I. Silone"'),
  media('Montesilvano', 'S.M. "Villa Verrocchio"'),
  media('Montesilvano', 'Scuola Media "Il Nazareno" (paritaria)'),
  superiore('Montesilvano', 'Liceo Scientifico "C. D\'Ascanio"'),
  superiore('Montesilvano', 'IIS "E. Alessandrini"'),
  media('Spoltore', 'S.M. "D. Alighieri"'),
  media('Città Sant\'Angelo', 'S.M. "N. Giansante"'),
  superiore('Città Sant\'Angelo', 'Liceo Scientifico "B. Spaventa"'),
  superiore('Città Sant\'Angelo', 'Liceo delle Scienze Umane "B. Spaventa"'),
  media('Silvi', 'Sc. Media "G. Pascoli"'),
  superiore('Silvi', 'I.P. Servizi Enogastronomia e Ospitalità Alberghiera'),
  media('Pianella', 'S.M. "P. Giovanni XXIII"'),
  media('Loreto Aprutino', 'S.M. "G. Rasetti"'),
  media('Cepagatti', 'S.M. "G. D\'Annunzio"'),

  // Entroterra a nord-est di Chieti
  media('Miglianico', 'S.M. "G. Valignani" (I.C. Ripa Teatina–Miglianico)'),
  media('Tollo', 'S.M. di Tollo (I.C. "N. Nicolini" Orsogna-Tollo)'),
  media('Ripa Teatina', 'S.M. "M. Buonarroti"'),
  media('Torrevecchia Teatina', 'S.M. di Torrevecchia Teatina'),
  media('Giuliano Teatino', 'S.M. "Don Ferdinando Cocco"'),
  media('Vacri', 'S.M. di Vacri (I.C. Bucchianico)'),
  media('Villamagna', 'S.M. di Villamagna (I.C. Bucchianico)'),
  media('Bucchianico', 'S.M. di Bucchianico (I.C. Bucchianico)'),
  media('Casalincontrada', 'S.M. di Casalincontrada'),
  media('Frisa', 'S.M. di Frisa (I.C. Lanciano "Don L. Milani")'),
  media('Crecchio', 'S.M. di Crecchio (I.C. "N. Nicolini" Orsogna-Tollo)'),
  media('Orsogna', 'S.M. di Orsogna (I.C. "N. Nicolini" Orsogna-Tollo)'),
  media('Castel Frentano', 'S.M. di Castel Frentano'),

  // Costa a sud e Frentano
  media('Ortona', 'S.M. "Fonte Grande" (I.C. Ortona 1 "M. Serao")'),
  media('Ortona', 'S.M. "Pugliesi" (I.C. Ortona "F. P. Tosti")'),
  superiore('Ortona', 'Liceo Scientifico "A. Volta" — sede succursale di Ortona'),
  superiore('Ortona', 'Istituto Nautico "Acciaiuoli" (IIS Acciaiuoli-Einaudi)'),
  superiore('Ortona', 'ITC "Einaudi" (IIS Acciaiuoli-Einaudi)'),
  superiore('Ortona', 'Istituto Professionale "Marconi" (IIS Acciaiuoli-Einaudi)'),
  media('San Vito Chietino', 'S.M. "G. D\'Annunzio"'),
  media('Rocca San Giovanni', 'S.M. di Rocca San Giovanni'),
  media('Fossacesia', 'S.M. "P. D. Pollidori"'),
  media('Mozzagrogna', 'S.M. di Mozzagrogna'),
  media('Torino di Sangro', 'S.M. di Torino di Sangro (I.C. Paglieta)'),
  media('Paglieta', 'S.M. di Paglieta (I.C. "B. Croce")'),

  // Lanciano (bordo raggio, bacino importante per l'Open Day)
  media('Lanciano', 'S.M. "G. D\'Annunzio"'),
  media('Lanciano', 'S.M. "Umberto I"'),
  media('Lanciano', 'S.M. "G. Mazzini" (I.C. "M. Bosco")'),
  media('Lanciano', 'S.M. "Don L. Milani"'),
  superiore('Lanciano', 'Liceo "De Titta" (IIS De Titta-Fermi)'),
  superiore('Lanciano', 'IT "E. Fermi" (IIS De Titta-Fermi)'),
  superiore('Lanciano', 'Liceo "Da Vinci" (IIS Da Vinci-De Giorgio)'),
  superiore('Lanciano', 'IT "L. Da Vinci" (tecnico tecnologico)'),
  superiore('Lanciano', 'IP "P. De Giorgio" (professionale)'),
  superiore('Lanciano', 'Liceo Classico "V. Emanuele II"'),
  superiore('Lanciano', 'Liceo Artistico "Palizzi"'),
  superiore('Lanciano', 'Liceo Scientifico "G. Galilei" di Lanciano'),
]

const SCHOOL_SEARCH_SEPARATOR = ' — '

export function formatSurveySchool(school: SurveySchool): string {
  return `${school.comune}${SCHOOL_SEARCH_SEPARATOR}${school.nome}`
}

export function surveySchoolSearchText(school: SurveySchool): string {
  return formatSurveySchool(school)
    .toLocaleLowerCase('it')
    .replace(/[’']/g, ' ')
    .replace(/[^a-zàèéìòù0-9]+/g, ' ')
    .trim()
}

export function searchSurveySchools(query: string, limit = 8): SurveySchool[] {
  const normalized = query
    .toLocaleLowerCase('it')
    .replace(/[’']/g, ' ')
    .replace(/[^a-zàèéìòù0-9]+/g, ' ')
    .trim()
  if (!normalized) return []

  const terms = normalized.split(/\s+/).filter(Boolean)
  const scored: { school: SurveySchool; score: number }[] = []

  for (const school of SURVEY_SCHOOLS) {
    const haystack = surveySchoolSearchText(school)
    let score = 0
    let matchedAll = true
    for (const term of terms) {
      if (haystack.includes(term)) {
        score += haystack.startsWith(term) ? 3 : 1
      } else {
        matchedAll = false
        break
      }
    }
    if (matchedAll) scored.push({ school, score })
  }

  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, limit).map((entry) => entry.school)
}
