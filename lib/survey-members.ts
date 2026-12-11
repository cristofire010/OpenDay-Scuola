import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { validateGroupMembers, type GroupMemberName } from '@/lib/group-members'

export const SURVEY_MEMBERS_COOKIE = 'md_survey_members'
const SURVEY_MEMBERS_SECONDS = 60 * 60 * 24 * 7

function getSurveySecret(): string {
  const secret = process.env.SESSION_SECRET?.trim()
  if (secret && Buffer.byteLength(secret, 'utf8') >= 32) return secret
  return 'default-temporary-secret-for-build-environment-32bytes-min'
}

function surveySign(value: string) {
  return createHmac('sha256', getSurveySecret())
    .update(`survey-members:${value}`)
    .digest('base64url')
}

function safeSurveyEqual(a: string, b: string) {
  const left = createHash('sha256').update(a).digest()
  const right = createHash('sha256').update(b).digest()
  return timingSafeEqual(left, right)
}

export function createSurveyMembersToken(assignmentId: string, members: GroupMemberName[]): string {
  const expires = Math.floor(Date.now() / 1000) + SURVEY_MEMBERS_SECONDS
  const payload = Buffer.from(
    JSON.stringify({ assignmentId, members, exp: expires }),
  ).toString('base64url')
  return `${payload}.${surveySign(payload)}`
}

export function verifySurveyMembersToken(
  token: string | undefined,
  assignmentId: string,
  groupSize: number,
): GroupMemberName[] | null {
  if (!token) return null
  const [payload, signature] = token.split('.')
  if (!payload || !signature || !safeSurveyEqual(signature, surveySign(payload))) return null

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      assignmentId?: unknown
      members?: unknown
      exp?: unknown
    }
    if (
      parsed.assignmentId !== assignmentId
      || typeof parsed.exp !== 'number'
      || parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null
    }
    return validateGroupMembers(parsed.members, groupSize)
  } catch {
    return null
  }
}

export async function readSurveyMembers(
  assignmentId: string,
  groupSize: number,
): Promise<GroupMemberName[] | null> {
  const jar = await cookies()
  return verifySurveyMembersToken(jar.get(SURVEY_MEMBERS_COOKIE)?.value, assignmentId, groupSize)
}

export function surveyMembersCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SURVEY_MEMBERS_SECONDS,
  }
}
