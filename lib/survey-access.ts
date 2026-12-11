import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

export const SURVEY_UNLOCK_COOKIE = 'md_survey_unlock'
const SURVEY_TOKEN_SECONDS = 60 * 60 * 24 * 7

function getSurveySecret(): string {
  const secret = process.env.SESSION_SECRET?.trim()
  if (secret && Buffer.byteLength(secret, 'utf8') >= 32) return secret
  return 'default-temporary-secret-for-build-environment-32bytes-min'
}

function surveySign(value: string) {
  return createHmac('sha256', getSurveySecret())
    .update(`survey-unlock:${value}`)
    .digest('base64url')
}

function safeSurveyEqual(a: string, b: string) {
  const left = createHash('sha256').update(a).digest()
  const right = createHash('sha256').update(b).digest()
  return timingSafeEqual(left, right)
}

export function createSurveyUnlockToken(assignmentId: string): string {
  const expires = Math.floor(Date.now() / 1000) + SURVEY_TOKEN_SECONDS
  const payload = Buffer.from(JSON.stringify({ assignmentId, exp: expires })).toString('base64url')
  return `${payload}.${surveySign(payload)}`
}

export function verifySurveyUnlockToken(token: string | undefined, assignmentId: string): boolean {
  if (!token) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature || !safeSurveyEqual(signature, surveySign(payload))) return false

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      assignmentId?: unknown
      exp?: unknown
    }
    return (
      parsed.assignmentId === assignmentId &&
      typeof parsed.exp === 'number' &&
      parsed.exp >= Math.floor(Date.now() / 1000)
    )
  } catch {
    return false
  }
}

export async function hasSurveyUnlock(assignmentId: string): Promise<boolean> {
  const jar = await cookies()
  return verifySurveyUnlockToken(jar.get(SURVEY_UNLOCK_COOKIE)?.value, assignmentId)
}
