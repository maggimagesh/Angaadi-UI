// Tests for /robots.txt, /llms.txt and /llm.txt (api/crawl-rules.js).
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test, { describe } from 'node:test'

type Headers = Record<string, string>
type Res = { statusCode: number | null; headers: Headers; body: string | undefined }
type Mod = {
  default: (req: object, res: object) => void
  classify: (headers: Headers, list: unknown) => string
  parseAllowList: (text: string) => unknown
  isAllowedAddress: (ip: string | undefined, list: unknown) => boolean
}

// A computed specifier keeps tsc from type-checking the plain .js function.
const mod: Mod = await import(new URL('../../api/crawl-rules.js', import.meta.url).href)

// Documentation addresses, not real ones: the repository is public.
const OWN = '203.0.113.7'
const OTHER = '198.51.100.9'
process.env.CRAWL_ALLOWED_IPS = '203.0.113.0/28, 2001:db8:1::/48'

const CHROME = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36'

function get(file: string, headers: Headers, method = 'GET'): Res {
  const out: Res = { statusCode: null, headers: {}, body: undefined }
  const res = {
    setHeader(name: string, value: string) { out.headers[name.toLowerCase()] = value },
    status(code: number) { out.statusCode = code; return res },
    send(body: string) { out.body = body },
  }
  mod.default({ method, query: { file }, headers: { 'x-real-ip': OTHER, ...headers } }, res)
  return out
}

/** Can `agent` fetch `path`? The longest matching rule of its own group wins, else of "*". */
function mayCrawl(robots: string, agent: string, path: string): boolean {
  const groups: { agents: string[]; rules: [string, string][] }[] = []
  let open = false
  for (const line of robots.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)) {
    const [key, value] = [line.slice(0, line.indexOf(':')).toLowerCase(), line.slice(line.indexOf(':') + 1).trim()]
    if (key === 'user-agent') {
      if (!open) groups.push({ agents: [], rules: [] })
      groups[groups.length - 1].agents.push(value.toLowerCase())
      open = true
    } else {
      groups[groups.length - 1].rules.push([key, value])
      open = false
    }
  }
  const group = groups.find((g) => g.agents.includes(agent.toLowerCase())) ?? groups.find((g) => g.agents.includes('*'))
  const match = (group?.rules ?? []).filter(([, p]) => path.startsWith(p)).sort((a, b) => b[1].length - a[1].length)[0]
  return !match || match[0] === 'allow'
}

describe('crawl rules', () => {
  const robots = get('robots', { 'user-agent': 'GPTBot/1.2' }).body ?? ''

  test('named bots and plain scripts read the rules', () => {
    for (const ua of ['GPTBot/1.2', 'Mozilla/5.0 (compatible; Googlebot/2.1)', 'Mozilla/5.0 (compatible; ElevenlabsCrawler/1.0)', 'meta-externalagent/1.1', 'curl/8.5.0', 'python-requests/2.32', '']) {
      const out = get('robots', { 'user-agent': ua, accept: '*/*' })
      assert.equal(out.statusCode, 200, ua)
      assert.equal(out.headers['content-type'], 'text/plain; charset=utf-8')
      assert.equal(out.headers['cache-control'], 'no-store, max-age=0')
      assert.equal(out.body, robots)
    }
  })

  test('a person in a browser gets a 404 for every file', () => {
    const people: Headers[] = [
      { 'user-agent': CHROME, 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'none', accept: 'text/html' },
      { 'user-agent': CHROME, 'sec-fetch-mode': 'cors', 'sec-fetch-site': 'same-origin', accept: '*/*' },
      { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) Safari/604.1', accept: 'text/html,*/*;q=0.8' },
      { 'user-agent': 'Mozilla/5.0 (Linux; Android 14; CUBOT KINGKONG) Chrome/140.0 Mobile Safari/537.36', 'sec-fetch-mode': 'navigate' },
    ]
    for (const headers of people) for (const file of ['robots', 'llms']) {
      const out = get(file, headers)
      assert.equal(out.statusCode, 404, headers['user-agent'])
      assert.equal(out.body, 'Not found')
    }
  })

  test("the owner's crawlers get the playground rules, whatever they call themselves", () => {
    for (const ua of [CHROME, 'curl/8.5.0', 'Scrapy/2.13']) {
      const out = get('robots', { 'user-agent': ua, 'x-real-ip': OWN, 'sec-fetch-mode': 'navigate' })
      assert.equal(out.statusCode, 200)
      const body = out.body ?? ''
      assert.ok(mayCrawl(body, 'AnyCrawler', '/'))
      assert.ok(mayCrawl(body, 'AnyCrawler', '/cdtest/price'))
      assert.ok(mayCrawl(body, 'AnyCrawler', '/pagination/s/I17/list?page=5'))
      // Scenario I17 depends on these.
      for (const page of [6, 7, 8, 9, 10]) assert.equal(mayCrawl(body, 'AnyCrawler', `/pagination/s/I17/list?page=${page}`), false)
    }
    assert.match(get('llms', { 'x-real-ip': OWN }).body ?? '', /allow list/)
  })

  test('only Google and Bing search may crawl', () => {
    for (const agent of ['Googlebot', 'Google-InspectionTool', 'bingbot', 'BingPreview']) assert.ok(mayCrawl(robots, agent, '/products'), agent)
    for (const agent of ['Google-Extended', 'GoogleOther', '__usage_ai-training', 'Applebot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'ElevenlabsCrawler', 'DuckDuckBot', 'SomeNewBot']) {
      for (const path of ['/', '/products', '/pagination', '/cdtest/price', '/5mb-1/', '/images/a.png']) assert.equal(mayCrawl(robots, agent, path), false, `${agent} ${path}`)
    }
  })

  test('the allow list takes addresses and ranges, and skips mistakes', () => {
    const list = mod.parseAllowList('203.0.113.7,198.51.100.0/24 2001:db8::/32, nonsense, 10.0.0.1/abc, 0.0.0.0/0, 1.2.3.4/40')
    for (const ip of ['203.0.113.7', '198.51.100.200', '2001:db8::1']) assert.ok(mod.isAllowedAddress(ip, list), ip)
    for (const ip of ['203.0.113.8', '8.8.8.8', '10.0.0.1', '1.2.3.4', '2001:db9::1', '', undefined]) assert.equal(mod.isAllowedAddress(ip, list), false, String(ip))
    assert.equal(mod.isAllowedAddress('203.0.113.7', mod.parseAllowList('')), false)
  })

  test('llms.txt is markdown with a title, and only GET and HEAD are answered', () => {
    assert.match(get('llms', { 'user-agent': 'ClaudeBot/1.0' }).body ?? '', /^# Angaadi\n\n> AI systems may not use this site\./)
    assert.equal(get('robots', { 'user-agent': 'GPTBot' }, 'POST').statusCode, 405)
  })

  test('the routes come before the app shell and no static copy shadows them', () => {
    const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'))
    const sources: string[] = config.rewrites.map((r: { source: string }) => r.source)
    for (const path of ['/robots.txt', '/llms.txt', '/llm.txt']) {
      assert.ok(sources.indexOf(path) >= 0 && sources.indexOf(path) < sources.length - 1, path)
      assert.equal(existsSync(new URL(`../../public${path}`, import.meta.url)), false, path)
    }
  })
})
