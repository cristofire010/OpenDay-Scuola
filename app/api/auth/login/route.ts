import { NextResponse } from 'next/server'
import {
  SESSION_COOKIE,
  checkStaffPassword,
  createSessionToken,
  safeNextPath,
  sessionCookieOptions,
  type Session,
} from '@/lib/auth'
import { authenticateTutor } from '@/lib/tutor-accounts'
import { rateLimit } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/request'

export const runtime = 'nodejs'

type LoginPayload = { username?: unknown; password?: unknown; next?: unknown }

const LOGIN_PAGE = '/accesso'

const ERROR_MESSAGES = {
  richiesta: 'Richiesta non valida. Riprova.',
  password: 'Inserisci la password.',
  credenziali: 'Nome utente o password non corretti.',
  rate: 'Troppi tentativi. Riprova tra qualche minuto.',
  servizio: 'Il servizio di accesso non è raggiungibile. Riprova tra poco.',
} as const

type ErrorCode = keyof typeof ERROR_MESSAGES

/**
 * Il form di /accesso invia i campi come form HTML: così il login funziona
 * anche se il JavaScript non è ancora caricato, e il cookie viene salvato
 * durante una navigazione normale (il caso più compatibile con Safari/iOS).
 * L'area staff usa invece JSON tramite fetch.
 */
async function parseRequest(request: Request): Promise<{ payload: LoginPayload | null; fromForm: boolean }> {
  const contentType = request.headers.get('content-type') ?? ''
  const fromForm = contentType.includes('application/x-www-form-urlencoded')
    || contentType.includes('multipart/form-data')

  if (fromForm) {
    try {
      const data = await request.formData()
      const field = (key: string) => {
        const value = data.get(key)
        return typeof value === 'string' ? value : ''
      }
      return {
        fromForm: true,
        payload: { username: field('username'), password: field('password'), next: field('next') },
      }
    } catch {
      return { fromForm: true, payload: null }
    }
  }

  try {
    const body: unknown = await request.json()
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return { fromForm: false, payload: null }
    }
    return { fromForm: false, payload: body as LoginPayload }
  } catch {
    return { fromForm: false, payload: null }
  }
}

/** Rientro alla pagina di accesso: niente JSON, niente JavaScript. */
function backToLoginPage(request: Request, code: ErrorCode, next: string, retryAfter?: number) {
  const url = new URL(LOGIN_PAGE, request.url)
  url.searchParams.set('errore', code)
  url.searchParams.set('next', next)
  return NextResponse.redirect(url, {
    status: 303,
    headers: retryAfter ? { 'Retry-After': String(retryAfter) } : undefined,
  })
}

export async function POST(request: Request) {
  const { payload, fromForm } = await parseRequest(request)
  const requested = safeNextPath(payload?.next)
  // Un tutor non può finire nelle aree dello staff: la destinazione la decide il server.
  const staffOnlyNext = requested.startsWith('/staff') || requested.startsWith('/admin')
  const tutorNext = staffOnlyNext ? '/tutor' : requested

  const fail = (code: ErrorCode, status: number, retryAfter?: number) => {
    if (fromForm) return backToLoginPage(request, code, tutorNext, retryAfter)
    return NextResponse.json(
      { error: ERROR_MESSAGES[code] },
      { status, headers: retryAfter ? { 'Retry-After': String(retryAfter) } : undefined },
    )
  }

  if (!payload) return fail('richiesta', 400)

  const ip = await getClientIp()
  const limit = await rateLimit(`login:${ip}`, 10, 300)
  if (!limit.ok) return fail('rate', 429, limit.retryAfter)

  const username = typeof payload.username === 'string' ? payload.username.trim() : ''
  const password = typeof payload.password === 'string' ? payload.password : ''
  if (!password) return fail('password', 400)

  let session: Session | null = null
  try {
    if (username) {
      session = await authenticateTutor(username, password)
    } else if (checkStaffPassword(password)) {
      session = { role: 'staff' }
    }
  } catch (error) {
    console.error('Login non riuscito', error)
    return fail('servizio', 503)
  }

  if (!session) return fail('credenziali', 401)

  const next = session.role === 'tutor' && staffOnlyNext ? '/tutor' : requested
  const token = createSessionToken(session)

  if (fromForm) {
    const response = NextResponse.redirect(new URL(next, request.url), 303)
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions)
    return response
  }

  const response = NextResponse.json({ ok: true, role: session.role, name: session.name, next })
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions)
  return response
}
