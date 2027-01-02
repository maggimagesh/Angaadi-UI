import { Link } from 'react-router-dom'
import { FIXTURE_ROUTES, GROUP_LABELS, GROUP_ORDER } from '../routes'
import { db, tid } from './names'
import { Head, Icon, Page, Win } from './ui'

/** Working sample values for the routes that need one. */
const SAMPLES: Record<string, string> = { ':token': 'demo-token', ':designId': 'banner-1' }
const openable = (path: string) =>
  path
    .split('/')
    .map((part) => SAMPLES[part] ?? part.replace(/^:/, ''))
    .join('/')

export default function Playground() {
  return (
    <Page {...tid('playground-page')}>
      <Head
        title="Every fixture, one page."
        lede={`Angaadi is also a practice ground for test authors. ${FIXTURE_ROUTES.length} routes, and each one sets one trap.`}
      />
      <div style={{ marginTop: 56 }}>
        <Win title="Pagination Playground" {...tid('pagination-playground')}>
          <p style={{ maxWidth: '68ch' }}>
            100 scenarios from real sites: counters, next links, cursors, request-body APIs, load-more,
            infinite scroll, feeds and faults. Each has an answer key and a request log.
          </p>
          <div>
            {/* A standalone page outside this app, so a full navigation. */}
            <a className={db('btn go')} href="/pagination">
              Open the catalogue
            </a>
          </div>
        </Win>
      </div>
      {GROUP_ORDER.map((group) => {
        const routes = FIXTURE_ROUTES.filter((r) => r.group === group)
        if (!routes.length) return null
        return (
          <section
            key={group}
            className={db('g')}
            style={{ marginTop: 64 }}
            aria-labelledby={`group-${group}`}
          >
            <h2 className={db('c4 stick')} id={`group-${group}`}>
              {GROUP_LABELS[group]}
            </h2>
            <div className={db('c8')}>
              {routes.map((r) => (
                <Link key={r.path} className={db('line fixture')} to={openable(r.path)}>
                  <span>
                    <b className={db('b')}>{r.path}</b>
                    <br />
                    <span className={db('m')}>{r.description}</span>
                  </span>
                  <span className={db('m trap')}>{r.watchOut === '—' ? '' : r.watchOut}</span>
                  <Icon n="arrow" />
                </Link>
              ))}
            </div>
          </section>
        )
      })}
    </Page>
  )
}
