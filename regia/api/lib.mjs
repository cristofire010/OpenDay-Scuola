// Dashboard Regia su Vercel: chiama il sito Vercel e Neon (HTTPS).
// Niente chiavi nel codice: DATABASE_URL sta nelle variabili del progetto Vercel.
// Solo lettura: esegue solo query SELECT via Neon HTTP.

const SITE_URL = 'https://open-day-scuola.vercel.app'

// Regole del sito in produzione (lib/tutor-matching.ts)
const MAX_GROUPS = 1
const MAX_PEOPLE = 12

const n = (v) => Number(v ?? 0)

async function q(env, sql, params = []) {
  const dbUrl = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL
  if (!dbUrl) throw new Error('DATABASE_URL non impostato')
  const host = new URL(dbUrl).hostname.replace(/-pooler\./, '.')
  const res = await fetch('https://' + host + '/sql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': dbUrl },
    body: JSON.stringify({ query: sql, params }),
  })
  if (!res.ok) throw new Error('Errore lettura dati: ' + res.status)
  const json = await res.json()
  return json.rows ?? []
}

async function probe(path) {
  const t = Date.now()
  const res = await fetch(SITE_URL + path, { redirect: 'follow' })
  await res.text().catch(() => '')
  return { ms: Date.now() - t, code: res.status }
}

async function siteCheck() {
  const checkedAt = new Date().toISOString()
  try {
    const home = await probe('/')
    const data = await probe('/api/assignments/overview')
    const ok = home.code >= 200 && home.code < 300 && data.code >= 200 && data.code < 300
    return { status: ok ? 'ok' : 'down', checkedAt, homeMs: home.ms, dataMs: data.ms, homeCode: home.code, dataCode: data.code, detail: null }
  } catch (e) {
    return { status: 'down', checkedAt, homeMs: null, dataMs: null, homeCode: null, dataCode: null, detail: String(e?.message || e) }
  }
}

async function snapshot(env) {
  const [openByStatus, allTime, todayCreated, todayArrived, todayCompleted, tutorRows, openTutorNames, queueRows, activity, recent] = await Promise.all([
    q(env, `select status, count(*)::int as groups, coalesce(sum(group_size),0)::int as people from open_day_participants where completed_at is null group by status`),
    q(env, `select count(*)::int as groups, coalesce(sum(group_size),0)::int as people from open_day_participants`),
    q(env, `select count(*)::int as groups, coalesce(sum(group_size),0)::int as people from open_day_participants where created_at >= date_trunc('day', now())`),
    q(env, `select count(*)::int as groups from open_day_participants where arrived_at >= date_trunc('day', now())`),
    q(env, `select count(*)::int as groups from open_day_participants where completed_at >= date_trunc('day', now())`),
    q(env, `select t.id, t.username, t.display_name, t.active, t.last_login_at,
              coalesce(g.groups,0)::int as groups, coalesce(g.people,0)::int as people
         from open_day_tutor_accounts t
         left join (
           select assigned_tutor_name as name, count(*)::int as groups, coalesce(sum(group_size),0)::int as people
           from open_day_participants
           where completed_at is null and assigned_tutor_name is not null
           group by assigned_tutor_name
         ) g on g.name = t.display_name
         order by t.display_name`),
    q(env, `select assigned_tutor_name as name, count(*)::int as groups, coalesce(sum(group_size),0)::int as people
         from open_day_participants
         where completed_at is null and assigned_tutor_name is not null
         group by assigned_tutor_name`),
    q(env, `select id, display_name, group_size, created_at
         from open_day_participants
         where status = 'queued' and completed_at is null
         order by created_at, id limit 30`),
    q(env, `select to_char(t, 'HH24:MI') as label, src as kind, count(*)::int as c
         from (
           select date_trunc('minute', created_at) as t, 'signup' as src from open_day_participants
           union all
           select date_trunc('minute', arrived_at) as t, 'arrive' as src from open_day_participants where arrived_at is not null
           union all
           select date_trunc('minute', completed_at) as t, 'done' as src from open_day_participants where completed_at is not null
         ) e
        where t >= now() - interval '60 minutes'
        group by t, src order by t`),
    q(env, `select display_name, group_size, status, assigned_tutor_name, created_at, arrived_at, completed_at
         from open_day_participants order by created_at desc limit 15`),
  ])

  const byStatus = {}
  let openGroups = 0, openPeople = 0
  for (const r of openByStatus) {
    byStatus[r.status] = { groups: n(r.groups), people: n(r.people) }
    openGroups += n(r.groups)
    openPeople += n(r.people)
  }
  const queued = byStatus.queued?.groups ?? 0
  const queuedPeople = byStatus.queued?.people ?? 0
  const arrived = byStatus.arrived?.groups ?? 0

  const iso = (d) => (d ? new Date(d).toISOString() : null)
  const tutors = tutorRows.map((t) => ({
    id: t.id, username: t.username, name: t.display_name, active: t.active,
    lastLoginAt: iso(t.last_login_at), groups: n(t.groups), people: n(t.people),
  }))
  const activeTutors = tutors.filter((t) => t.active)
  const inactiveTutors = tutors.filter((t) => !t.active)
  const freeTutors = activeTutors.filter((t) => t.groups === 0).length
  const busyTutors = activeTutors.filter((t) => t.groups >= 1).length

  const knownNames = new Set(tutors.map((t) => t.name))
  const orphanTutors = openTutorNames.filter((r) => !knownNames.has(r.name))

  const queue = queueRows.map((r, i) => ({ position: i + 1, name: r.display_name, people: n(r.group_size), since: iso(r.created_at) }))

  const check = await siteCheck()
  const alerts = []
  const add = (level, title, detail) => alerts.push({ level, title, detail })
  if (check.status === 'down') add('crit', 'Il sito su Vercel non risponde', `Home ${check.homeCode ?? '—'}, dati ${check.dataCode ?? '—'}.`)
  else if (check.status === 'ok' && ((check.homeMs || 0) > 3000 || (check.dataMs || 0) > 3000)) add('warn', 'Il sito su Vercel è lento', `Home ${check.homeMs} ms, dati ${check.dataMs} ms.`)
  for (const t of activeTutors) {
    if (t.groups > MAX_GROUPS) add('crit', `${t.name} ha più di un gruppo`, `Ne ha ${t.groups}. Il sito ne assegna uno solo.`)
    if (t.people > MAX_PEOPLE) add('crit', `${t.name} è oltre 12 persone`, `${t.people} persone sul suo gruppo (massimo ${MAX_PEOPLE}).`)
  }
  for (const t of inactiveTutors) if (t.groups > 0) add('crit', `${t.name} è disattivato ma ha un gruppo`, `Ha ancora ${t.groups} gruppi aperti.`)
  for (const o of orphanTutors) add('warn', `Gruppi sul nome «${o.name}»`, `${n(o.groups)} gruppi aperti su un nome senza account tutor.`)
  if (queued > 0) add('warn', `${queued} gruppi in coda`, 'Nessun tutor libero al momento dell’iscrizione.')
  if (tutors.length === 0) add('crit', 'Nessun account tutor', 'Senza tutor ogni iscrizione finisce in coda.')
  else if (activeTutors.length === 0) add('crit', 'Nessun tutor attivo', 'Tutti gli account sono disattivati.')
  const neverLogged = activeTutors.filter((t) => !t.lastLoginAt)
  if (neverLogged.length && openGroups === 0) add('info', `${neverLogged.length} tutor non hanno mai fatto accesso`, 'Succede prima dell’evento.')

  const levelOrder = { crit: 0, warn: 1, info: 2 }
  alerts.sort((a, b) => levelOrder[a.level] - levelOrder[b.level])

  return {
    generatedAt: new Date().toISOString(),
    siteUrl: SITE_URL,
    siteCheck: check,
    rules: { maxGroupsPerTutor: MAX_GROUPS, maxPeoplePerTutor: MAX_PEOPLE },
    totals: {
      openGroups, openPeople, queued, queuedPeople, arrived,
      freeTutors, busyTutors, activeTutors: activeTutors.length, inactiveTutors: inactiveTutors.length,
      allGroups: n(allTime[0]?.groups), allPeople: n(allTime[0]?.people),
      todayGroups: n(todayCreated[0]?.groups), todayPeople: n(todayCreated[0]?.people),
      todayArrived: n(todayArrived[0]?.groups), todayCompleted: n(todayCompleted[0]?.groups),
    },
    byStatus,
    tutors,
    queue,
    recent: recent.map((r) => ({
      name: r.display_name, people: n(r.group_size), status: r.status,
      tutor: r.assigned_tutor_name, createdAt: iso(r.created_at),
      arrivedAt: iso(r.arrived_at), completedAt: iso(r.completed_at),
    })),
    activity,
    alerts,
  }
}

export const handler = {
  async fetch(request, env) {
    const url = new URL(request.url)
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } })
    try {
      if (url.pathname === '/api/snapshot') return json(await snapshot(env))
      if (url.pathname === '/api/health') { await q(env, 'select 1 as ok'); return json({ ok: true }) }
      return json({ error: 'Non trovato' }, 404)
    } catch (e) {
      return json({ error: 'Impossibile leggere il database.', detail: String(e?.message || e) }, 500)
    }
  },
}
