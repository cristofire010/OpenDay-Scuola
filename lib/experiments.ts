import data from './experiments.json'

/** Dimensione massima di un gruppo. */
export const GROUP_SIZE = 6

/** Minimo di laboratori da scegliere per ogni giro: la tappa finale non conta. */
export const MIN_SELECTED_STATIONS = 4

export type ExperimentCategory = 'Umanistico' | 'Scientifico' | 'Lingue' | 'Tecnologia' | 'Finale'
export type ExperimentAccent =
  | 'blu'
  | 'arancio'
  | 'verde'
  | 'viola'
  | 'turchese'
  | 'rosa'
  | 'giallo'
  | 'rosso'
  | 'inchiostro'

export type Experiment = {
  slug: string
  number: string
  title: string
  shortDescription: string
  description: string
  question: string
  image: string
  imageAlt: string
  category: ExperimentCategory
  duration: string
  age: string
  station: string
  room: string
  meetingPoint: string
  directions: string
  guide: string
  guideRole: string
  guideInitials: string
  accent: ExperimentAccent
  /** true per la tappa finale: non compare fra i laboratori scegliibili. */
  mandatory?: boolean
  materials: string[]
  steps: string[]
}

/**
 * Le linee del laboratorio: ogni laboratorio ha un colore suo.
 * Se cambi i colori della segnaletica, aggiorna qui e in lib/experiments.json
 * (poi rilancia `pnpm db:setup` per aggiornare il database).
 */
export type Line = {
  accent: ExperimentAccent
  letter: string
  name: string
  colorName: string
  room: string
}

export const LINES: Line[] = [
  { accent: 'blu', letter: 'A', name: 'Linea blu', colorName: 'blu', room: 'Laboratorio di Fisica' },
  { accent: 'arancio', letter: 'B', name: 'Linea arancione', colorName: 'arancione', room: 'Aula di Inglese' },
  { accent: 'verde', letter: 'C', name: 'Linea verde', colorName: 'verde', room: 'Laboratorio di Scienze' },
  { accent: 'viola', letter: 'D', name: 'Linea viola', colorName: 'viola', room: 'Aula Italiano e Filosofia' },
  { accent: 'turchese', letter: 'E', name: 'Linea turchese', colorName: 'turchese', room: 'Laboratorio di Informatica' },
  { accent: 'rosa', letter: 'F', name: 'Linea rosa', colorName: 'rosa', room: 'Aula Visori' },
  { accent: 'giallo', letter: 'G', name: 'Linea gialla', colorName: 'giallo', room: 'Aula di Matematica' },
  { accent: 'rosso', letter: 'H', name: 'Linea rossa', colorName: 'rosso', room: 'Aula di Latino' },
  { accent: 'inchiostro', letter: 'I', name: 'Linea inchiostro', colorName: 'inchiostro', room: 'Palestra' },
]

export const experiments = data as Experiment[]

/** I laboratori che si possono scegliere: la tappa finale non compare nell'elenco. */
export const selectableExperiments = experiments.filter((experiment) => !experiment.mandatory)

/** La tappa finale obbligatoria, aggiunta automaticamente in fondo a ogni giro. */
export const finalStopExperiment = experiments.find((experiment) => experiment.mandatory) ?? null
export const FINAL_STOP_SLUG = finalStopExperiment?.slug ?? null

export function isMandatorySlug(slug: string) {
  return Boolean(FINAL_STOP_SLUG && slug === FINAL_STOP_SLUG)
}

export function getExperiment(slug: string) {
  return experiments.find((experiment) => experiment.slug === slug)
}

export function getLine(accent: string): Line {
  return LINES.find((line) => line.accent === accent) ?? LINES[0]
}
