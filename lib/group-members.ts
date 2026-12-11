export type GroupMemberName = {
  firstName: string
  lastName: string
}

export const PERSON_NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ .'’\-][\p{L}\p{M}]+)*$/u

/**
 * Pulisce uno spazio di nome/cognome: toglie gli spazi in eccesso.
 * Accetta cognomi con più parole ("Di Crescenzo") e con apostrofo ("D'Ettore").
 */
export function cleanPersonName(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\s+/g, ' ')
}

/**
 * Totale iniziale delle parole: mette la maiuscola alla prima lettera e alle
 * lettere dopo spazio, apostrofo o trattino. Esempi:
 * "sara" -> "Sara", "di crescenzo" -> "Di Crescenzo", "d'ettore" -> "D'Ettore".
 * Non tocca gli spazi: è sicura da usare mentre l'utente scrive.
 */
export function capitalizePersonName(value: string): string {
  return value.replace(/(^|[\s'’\-])(\p{L})/gu, (_match, separator: string, letter: string) => (
    separator + letter.toUpperCase()
  ))
}

/** Forma definitiva salvata o mostrata: spazi puliti e maiuscole a posto. */
export function normalizePersonName(value: unknown): string {
  return capitalizePersonName(cleanPersonName(value))
}

function normalizeMember(raw: unknown): GroupMemberName | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const person = raw as Record<string, unknown>
  const firstName = normalizePersonName(person.firstName)
  const lastName = normalizePersonName(person.lastName)
  if (
    !firstName || firstName.length > 40 || !PERSON_NAME_PATTERN.test(firstName)
    || !lastName || lastName.length > 40 || !PERSON_NAME_PATTERN.test(lastName)
  ) {
    return null
  }
  return { firstName, lastName }
}

/**
 * Valida l'elenco nome+cognome di tutto il gruppo.
 * Restituisce null se il numero non combacia con groupSize o se un nome non è valido.
 */
export function validateGroupMembers(value: unknown, groupSize: number): GroupMemberName[] | null {
  if (!Array.isArray(value) || value.length !== groupSize) return null
  const members: GroupMemberName[] = []
  for (const raw of value) {
    const member = normalizeMember(raw)
    if (!member) return null
    members.push(member)
  }
  return members
}
