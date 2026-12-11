export const SURVEY_PREFERENCES = ['scienze-applicate', 'tradizionale'] as const

export type SurveyPreference = (typeof SURVEY_PREFERENCES)[number] | ''

export type SurveyRespondent = {
  firstName: string
  lastName: string
  origin: string
  preference: SurveyPreference
}

export const SURVEY_PREFERENCE_LABELS: Record<Exclude<SurveyPreference, ''>, string> = {
  'scienze-applicate': 'Scienze applicate',
  tradizionale: 'Tradizionale',
}

export const SURVEY_NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ .'’\-][\p{L}\p{M}]+)*$/u
export const SURVEY_ORIGIN_PATTERN = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}\s.'’"‘’`\-–—/():,&+]*$/u

export function cleanSurveyText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength)
}

export function validateSurveyRespondent(person: SurveyRespondent): string | null {
  if (!person.firstName || person.firstName.length > 40 || !SURVEY_NAME_PATTERN.test(person.firstName)) {
    return 'Scrivi un nome valido, usando solo lettere, spazi, apostrofi o trattini.'
  }
  if (!person.lastName || person.lastName.length > 40 || !SURVEY_NAME_PATTERN.test(person.lastName)) {
    return 'Scrivi un cognome valido, usando solo lettere, spazi, apostrofi o trattini.'
  }
  if (!person.origin || person.origin.length < 2 || person.origin.length > 120 || !SURVEY_ORIGIN_PATTERN.test(person.origin)) {
    return 'Scrivi la scuola o la classe di provenienza, per esempio: Scuola Media Rossi, 3B.'
  }
  // Preferenza facoltativa: vuoto ammesso, valori noti ammessi.
  if (person.preference !== '' && !SURVEY_PREFERENCES.includes(person.preference as (typeof SURVEY_PREFERENCES)[number])) {
    return 'Scegli la preferenza di indirizzo, oppure lasciala vuota.'
  }
  return null
}
