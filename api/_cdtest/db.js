/*
 * State store for /cdtest: Postgres schema `cdtest` in the Angaadi Supabase
 * project, reached through the Supabase connection pooler as the dedicated
 * least-privilege role `cdtest_app` (it can only touch the cdtest tables).
 *
 * CDTEST_DATABASE_URL must be the pooler's transaction-mode URL (port 6543),
 * so every serverless instance shares the same state and it survives restarts.
 */
import postgres from 'postgres'

let sql

function db() {
  if (!sql) {
    const url = process.env.CDTEST_DATABASE_URL
    if (!url) throw new Error('CDTEST_DATABASE_URL is not set')
    sql = postgres(url, {
      prepare: false, // required by the transaction pooler
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      ssl: 'require',
    })
  }
  return sql
}

export async function getVersion(page) {
  const rows = await db()`select version from cdtest.page_state where page = ${page}`
  return rows.length ? rows[0].version : 'v1'
}

export async function getAllVersions() {
  const rows = await db()`select page, version from cdtest.page_state`
  return Object.fromEntries(rows.map((r) => [r.page, r.version]))
}

export async function setVersion(page, version) {
  await db()`
    insert into cdtest.page_state (page, version, updated_at)
    values (${page}, ${version}, now())
    on conflict (page) do update set version = excluded.version, updated_at = now()
  `
}

export async function resetAll() {
  const s = db()
  await s.begin(async (tx) => {
    await tx`delete from cdtest.page_state`
    await tx`
      insert into cdtest.counter (name, value) values ('tick', 0)
      on conflict (name) do update set value = 0
    `
  })
}

export async function incrementTick() {
  const rows = await db()`
    insert into cdtest.counter (name, value) values ('tick', 1)
    on conflict (name) do update set value = cdtest.counter.value + 1
    returning value
  `
  return Number(rows[0].value)
}

export async function readTick() {
  const rows = await db()`select value from cdtest.counter where name = 'tick'`
  return rows.length ? Number(rows[0].value) : 0
}

const KEEP_LOG_ROWS = 50000

export async function logRequest(entry) {
  const s = db()
  const rows = await s`
    insert into cdtest.request_log (page, version, status, method, client_ip, user_agent)
    values (${entry.page}, ${entry.version}, ${entry.status}, ${entry.method}, ${entry.clientIp}, ${entry.userAgent})
    returning id
  `
  const id = Number(rows[0].id)
  // Keep the log bounded: every 500th insert drops rows older than the newest 50,000.
  if (id % 500 === 0) {
    await s`delete from cdtest.request_log where id <= ${id - KEEP_LOG_ROWS}`
  }
}

export async function readLog(page, limit) {
  const s = db()
  const rows = page
    ? await s`
        select ts, page, version, status, method, client_ip, user_agent
        from cdtest.request_log where page = ${page} order by id desc limit ${limit}`
    : await s`
        select ts, page, version, status, method, client_ip, user_agent
        from cdtest.request_log order by id desc limit ${limit}`
  return rows.map((r) => ({
    timestamp: new Date(r.ts).toISOString(),
    page: r.page,
    version: r.version,
    status: r.status,
    method: r.method,
    client_ip: r.client_ip,
    user_agent: r.user_agent,
  }))
}
