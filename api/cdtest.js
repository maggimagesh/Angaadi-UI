/*
 * CRAWLER TEST FIXTURE: /cdtest/** (change-detection test site)
 *
 * Vercel serverless function behind the /cdtest rewrites in vercel.json (they
 * sit before the SPA catch-all so they win). Pages are server-rendered plain
 * HTML whose version is switched through the admin API; state and the request
 * log live in Postgres (schema cdtest). The implementation lives in
 * api/_cdtest/ (underscore = not a function of its own). See docs/cdtest/README.md.
 */
import { handle } from './_cdtest/app.js'

// The `slow` page holds its response for 90 seconds.
export const config = { maxDuration: 120 }

export default function handler(req, res) {
  return handle(req, res)
}
