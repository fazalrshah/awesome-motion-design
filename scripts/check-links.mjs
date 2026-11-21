import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const resources = JSON.parse(readFileSync(new URL('data/resources.json', root), 'utf8'))
const readme = readFileSync(new URL('README.md', root), 'utf8')

const UA = 'Mozilla/5.0 (compatible; awesome-motion-design-link-check; +https://github.com/vawe-hq/awesome-motion-design)'
const CONCURRENCY = 8
const TIMEOUT_MS = 25000
// Some sites answer a script with 403 or 429 while they are up. For entries marked botProtected that is a warning.
const SOFT = new Set([403, 429])

async function request(url, method) {
  return fetch(url, { method, redirect: 'follow', headers: { 'user-agent': UA, accept: 'text/html,*/*' }, signal: AbortSignal.timeout(TIMEOUT_MS) })
}

async function check(entry) {
  let last = ''
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let res = await request(entry.url, 'HEAD')
      if (res.status >= 400) res = await request(entry.url, 'GET')
      if (res.status < 400) return { entry, ok: true }
      last = `HTTP ${res.status}`
      if (SOFT.has(res.status) && entry.botProtected) return { entry, ok: true, warn: last }
    } catch (error) {
      last = String(error.cause?.code || error.message)
      if (entry.botProtected && last === 'UND_ERR_HEADERS_OVERFLOW') return { entry, ok: true, warn: last }
    }
  }
  return { entry, ok: false, reason: last }
}

function syncProblems() {
  const inReadme = new Set([...readme.matchAll(/^- \[[^\]]+\]\((https?:\/\/[^)]+)\)/gm)].map((m) => m[1]))
  const inJson = new Set(resources.map((r) => r.url))
  const problems = []
  for (const url of inReadme) if (!inJson.has(url)) problems.push(`in README but not in data/resources.json: ${url}`)
  for (const url of inJson) if (!inReadme.has(url)) problems.push(`in data/resources.json but not in README: ${url}`)
  return problems
}

const queue = [...resources]
const results = []
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) results.push(await check(queue.shift()))
}))

const failed = results.filter((r) => !r.ok)
const warned = results.filter((r) => r.warn)
const sync = syncProblems()

for (const r of warned) console.log(`warn  ${r.entry.url}  ${r.warn} (bot protected)`)
for (const r of failed) console.log(`FAIL  ${r.entry.url}  ${r.reason}`)
for (const p of sync) console.log(`FAIL  ${p}`)
console.log(`${results.length} links, ${failed.length} failed, ${warned.length} warnings, ${sync.length} sync problems`)
process.exit(failed.length || sync.length ? 1 : 0)
