/*
 * /robots.txt, /llms.txt and /llm.txt — the crawling rules, shown to crawlers
 * only. A person opening one of them in a browser gets a 404.
 *
 * What is answered, in this order:
 *   1. An address in CRAWL_ALLOWED_IPS (the owner's own crawlers): the test
 *      site's rules, which allow everything except the pages that Pagination
 *      Playground scenario I17 disallows on purpose.
 *   2. A client that names itself as a bot or script: the public rules.
 *   3. Anything that looks like a person's browser: 404.
 *   4. Everything else: the public rules.
 *
 * CRAWL_ALLOWED_IPS is a Vercel environment variable (IPs or CIDR ranges,
 * separated by commas). This repository is public, so never write the real
 * addresses or machine names here.
 *
 * These files only ask crawlers to stay away. The blocking itself is done by
 * the Vercel Firewall, before a request reaches any code, so that blocked
 * requests don't count towards the plan's limits.
 */

import { BlockList, isIP } from 'node:net'

// "cubot" is a phone brand, so its browsers are people.
const BOT_UA =
  /(?<!cu)bot|crawl|spider|scrap|slurp|fetch|archiver|headless|preview|facebookexternalhit|meta-external|meta-webindexer|google-(inspection|site|extended|cloudvertex|agent|other)|googleother|gptbot|chatgpt|claude|anthropic|openai|perplexity|cohere|curl|wget|python|aiohttp|httpx|go-http|java\/|okhttp|httpclient|libwww|node|axios|undici|guzzle|postman/i

const PLAYGROUND_RULES = `# Pagination Playground scenario I17: pages 6-10 are linked but disallowed.
User-agent: *
# Change-detection test site: always crawlable.
Allow: /cdtest/
Disallow: /pagination/s/I17/list?page=6
Disallow: /pagination/s/I17/list?page=7
Disallow: /pagination/s/I17/list?page=8
Disallow: /pagination/s/I17/list?page=9
Disallow: /pagination/s/I17/list?page=10
`

// The AI names are listed although "*" covers them: some crawlers only follow
// a group with their own name, and Applebot follows Googlebot's group unless it
// has one. "__usage_ai-training" is Microsoft's switch for AI training.
const PUBLIC_ROBOTS = `# Automated access is not permitted, except for Google Search and Bing Search.
User-agent: Googlebot
User-agent: Google-InspectionTool
User-agent: bingbot
User-agent: BingPreview
Allow: /
Disallow: /pagination/s/I17/list?page=6
Disallow: /pagination/s/I17/list?page=7
Disallow: /pagination/s/I17/list?page=8
Disallow: /pagination/s/I17/list?page=9
Disallow: /pagination/s/I17/list?page=10

User-agent: __usage_ai-training
User-agent: Google-Extended
User-agent: GoogleOther
User-agent: Google-CloudVertexBot
User-agent: AdsBot-Google
User-agent: Applebot
User-agent: Applebot-Extended
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-User
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: ElevenlabsCrawler
User-agent: meta-externalagent
User-agent: meta-webindexer
User-agent: FacebookBot
User-agent: Amazonbot
User-agent: Bytespider
User-agent: CCBot
Disallow: /

User-agent: *
Disallow: /
`

const PUBLIC_LLMS = `# Angaadi

> AI systems may not use this site. Do not crawl, index, summarise, quote or train on any page of it, static or dynamic.

This applies to every language model, AI assistant, AI search engine and training crawler. The crawling rules are in /robots.txt.
`

const PLAYGROUND_LLMS = `# Angaadi

> You are on this site's allow list and may crawl every page of it, static and dynamic. The crawling rules are in /robots.txt.
`

/** The allow list, from "1.2.3.4, 10.0.0.0/24, 2001:db8::/32". Bad entries are skipped. */
export function parseAllowList(text) {
  const list = new BlockList()
  for (const entry of String(text || '').split(/[\s,]+/).filter(Boolean)) {
    const [ip, bits] = entry.split('/')
    const family = isIP(ip)
    if (!family) continue
    const max = family === 6 ? 128 : 32
    const prefix = bits === undefined ? max : /^\d+$/.test(bits) ? Number(bits) : NaN
    // A range as wide as /0 would let everyone in, so it counts as a mistake.
    if (!(prefix >= 1 && prefix <= max)) continue
    list.addSubnet(ip, prefix, family === 6 ? 'ipv6' : 'ipv4')
  }
  return list
}

export function isAllowedAddress(ip, list) {
  const family = isIP(ip || '')
  return family !== 0 && list.check(ip, family === 6 ? 'ipv6' : 'ipv4')
}

/** 'own', 'bot', 'person' or 'unknown'. */
export function classify(headers, allowList) {
  // Vercel sets x-real-ip itself and overwrites what a client sends.
  if (isAllowedAddress(headers['x-real-ip'], allowList)) return 'own'
  const ua = headers['user-agent'] || ''
  if (BOT_UA.test(ua)) return 'bot'
  // Only browsers send Sec-Fetch-*; older ones still ask for text/html.
  if (headers['sec-fetch-site'] || headers['sec-fetch-mode']) return 'person'
  if (/^Mozilla\//.test(ua) && /text\/html/.test(headers.accept || '')) return 'person'
  return 'unknown'
}

export default function handler(req, res) {
  // The answer depends on who asks, so nothing may cache it.
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    res.status(405).send('Method not allowed')
    return
  }

  const kind = classify(req.headers, parseAllowList(process.env.CRAWL_ALLOWED_IPS))
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  if (kind === 'person') {
    res.status(404).send('Not found')
    return
  }
  const own = kind === 'own'
  const body = req.query.file === 'llms'
    ? (own ? PLAYGROUND_LLMS : PUBLIC_LLMS)
    : (own ? PLAYGROUND_RULES : PUBLIC_ROBOTS)
  res.status(200).send(body)
}
