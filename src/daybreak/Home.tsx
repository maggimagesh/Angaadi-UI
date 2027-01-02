import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { DEPARTMENTS, productsHref } from '../data/catalog'
import { sampleProductById } from '../data/sampleCatalog'
import { useHome } from '../hooks/useHome'
import { useUIStore } from '../store/ui'
import { storeCategoryInfo } from '../utils/categoryStorage'
import { formatINR } from '../utils/currency'
import { ART, artUrl, type Art } from './art'
import { Card } from './Card'
import { Foot } from './Foot'
import { startStory, STOPS, type Story } from './home'
import { useStill } from './motion'
import { db, tid } from './names'
import { Btn, BtnLink, Bullets, Icon, Reveal, Skeletons } from './ui'

/* Each chapter is a product on the sample shelves, so its link and price are
   the same ones the product page shows. */
const CHAPTERS = [
  {
    k: 'laptop',
    id: 902080,
    from: 1.05,
    to: 3.95,
    title: 'Lift the lid.',
    body: 'Scroll, and the MacBook Air opens the way it does on your desk: one finger, no wobble, screen awake before it stops moving.',
    facts: [
      ['1.24 kg', 'lighter than most lunch'],
      ['18 hours', 'on one charge'],
      ['13.6-inch', 'Liquid Retina'],
    ],
  },
  {
    k: 'phone',
    id: 901040,
    from: 4.3,
    to: 7.2,
    title: 'Take it apart.',
    body: 'You should know what you are paying for. Keep scrolling and the Pixel 8a comes to pieces, layer by layer, then back together.',
    facts: [
      ['120 Hz', '6.1-inch OLED'],
      ['4,492 mAh', 'battery'],
      ['64 MP', 'main camera'],
    ],
  },
  {
    k: 'audio',
    id: 904010,
    from: 7.5,
    to: 10,
    title: 'Hear inside.',
    body: 'Cup, driver, cushion. Three parts do the work in the Sony WH-CH520, and the small orange one makes all the noise.',
    facts: [
      ['50 hours', 'of playing time'],
      ['30 mm', 'drivers'],
      ['147 g', 'on your head'],
    ],
  },
  {
    k: 'watch',
    id: 911040,
    from: 10.3,
    to: 13,
    title: 'Watch it rise.',
    body: 'Scroll from midnight to ten past ten on a Watch Series 9. The hands turn, the sun comes up, and the whole page goes from night to day.',
    facts: [
      ['2,000 nits', 'readable at noon'],
      ['18 hours', 'on one charge'],
      ['50 m', 'water resistance'],
    ],
  },
  {
    k: 'tv',
    id: 903040,
    from: 13.4,
    to: 14.95,
    title: 'Step inside.',
    body: 'A 55-inch Bravia XR, then no television at all. Keep going and you walk through the screen into the shop.',
    facts: [
      ['55-inch', '4K panel'],
      ['XR', 'Cognitive Processor'],
      ['Booked', 'installation at checkout'],
    ],
  },
]
const PARTS = [
  ['front', 'Cover glass'],
  ['oled', 'OLED panel'],
  ['frame', 'Aluminium frame'],
  ['cells', 'Battery and board'],
  ['shell', 'Back and cameras'],
]
const RAIL = ['Line-up', 'Laptop', 'Phone', 'Headphones', 'Watch', 'Television']

const TILES: [id: number, art: Art, line: string, size: string][] = [
  [2, 'laptopA', 'Open one and get going.', 'c8 xl'],
  [1, 'phoneA', 'Phones that earn their pocket.', 'c4'],
  [4, 'headphonesA', 'Sound you can hear through.', 'c4'],
  [11, 'watchA', 'Time, steps and sleep.', 'c4'],
  [3, 'tvA', 'Big pictures, booked installation.', 'c4'],
  [6, 'vacuum', 'Quiet help around the house.', 'c8 xl'],
  [21, 'gamepad', 'Controllers, mice and headsets.', 'c4'],
]
const PROMISES = [
  ['Landed price, always', 'GST, delivery and installation sit on the card, not at step four of checkout.'],
  ['Real stock counts', 'If the shelf says twelve, there are twelve.'],
  ['Returns without the runaround', '14 days, doorstep pickup, refund inside 48 hours of collection.'],
  ['EMI that adds up', 'No-cost EMI over 3 to 24 months keeps the shelf price the same.'],
]

export default function Home() {
  const { deals, dealsLoading, picks, picksLoading, alertEmail, setAlertEmail, alertSet, setAlertSet } =
    useHome()
  const toast = useUIStore((s) => s.openSuccess)
  const still = useStill()
  const track = useRef<HTMLElement>(null)
  const story = useRef<Story | null>(null)

  useEffect(() => {
    if (!track.current) return
    const running = startStory(track.current, still)
    story.current = running
    return () => running.stop()
  }, [still])

  const tiled = new Set(TILES.map(([id]) => id))
  const go = (id: number, slug: string) => () => storeCategoryInfo(id, slug)

  return (
    <div className="db">
      <main {...tid('home-page')}>
        <section className={db('track')} ref={track} {...tid('hero-banner')} aria-label="Product line-up">
          <div className={db('stage')}>
            <canvas aria-hidden="true" />
            <video muted playsInline preload="auto" aria-hidden="true" />
            <div className={db('chap hero on')} data-from="-1" data-to="0.55">
              <h1 style={{ marginTop: 0 }}>
                <Reveal text="Good gadgets, honest prices." />
              </h1>
              <p>
                The landed price, the real stock count and the delivery date, all on the card before you tap.
              </p>
              <div className={db('row')}>
                <BtnLink go to="/products?category=all">
                  Browse the shelves
                </BtnLink>
              </div>
            </div>
            {CHAPTERS.map((c) => {
              const p = sampleProductById(c.id)
              if (!p) return null
              const name = p.title.split(' · ')[0]
              return (
                <article
                  key={c.k}
                  className={db('chap')}
                  data-from={c.from}
                  data-to={c.to}
                  data-testid={`story-${c.k}`}
                >
                  <p className={db('b')}>{name.startsWith(p.brand) ? name : `${p.brand} ${name}`}</p>
                  <h2 className={db('d')}>{c.title}</h2>
                  <p>{c.body}</p>
                  <div className={db('row')}>
                    <BtnLink go to={`/product/${p.categoryId}/${p.id}`}>
                      See it up close
                    </BtnLink>
                    <span className={db('price num')}>{formatINR(p.price)}</span>
                  </div>
                  <dl className={db('facts')}>
                    {c.facts.map(([a, b]) => (
                      <div key={a}>
                        <dt>{a}</dt>
                        <dd>{b}</dd>
                      </div>
                    ))}
                  </dl>
                  <img
                    src={artUrl({ name: p.title, categoryId: p.categoryId, seed: p.id })}
                    alt=""
                    loading="lazy"
                  />
                </article>
              )
            })}
            {PARTS.map(([part, label]) => (
              <span key={part} className={db('tag3d')} data-part={part} aria-hidden="true">
                {label}
              </span>
            ))}
            <div className={db('rail')} role="group" aria-label="Jump to a product">
              {RAIL.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  title={label}
                  onClick={() => story.current?.jump(STOPS[i])}
                />
              ))}
            </div>
            <button
              type="button"
              className={db('ico introctl')}
              aria-label="Replay the intro video"
              title="Replay intro"
              onClick={() => (still ? toast('Scroll animation is switched off.') : story.current?.replay())}
            >
              <Icon n="replay" />
            </button>
          </div>
        </section>

        <div className={db('after')}>
          <section
            className={db('sec wrap')}
            data-testid="home-categories"
            aria-labelledby="home-categories-title"
          >
            <h2 className={db('d')} id="home-categories-title">
              Pick a shelf.
            </h2>
            <div className={db('g')} style={{ marginTop: 40 }}>
              {TILES.map(([id, art, line, size]) => {
                const d = DEPARTMENTS.find((x) => x.id === id)
                if (!d) return null
                return (
                  <Link
                    key={id}
                    className={db(`dept up ${size}`)}
                    to={productsHref(d.id, d.slug)}
                    onClick={go(d.id, d.slug)}
                    data-testid={`dock-${d.slug}`}
                  >
                    <span>
                      <span className={db('t')} style={{ display: 'block' }}>
                        {d.name}
                      </span>
                      <span className={db('m')} style={{ display: 'block', marginTop: 6 }}>
                        {line}
                      </span>
                    </span>
                    <img src={ART[art]} alt="" loading="lazy" width={720} height={720} />
                  </Link>
                )
              })}
            </div>
            <div className={db('chips')} style={{ marginTop: 24 }} data-testid="seasonal-spotlights">
              {DEPARTMENTS.filter((d) => !tiled.has(d.id)).map((d) => (
                <Link
                  key={d.id}
                  className={db('chip')}
                  to={productsHref(d.id, d.slug)}
                  onClick={go(d.id, d.slug)}
                >
                  {d.chip ?? d.name}
                </Link>
              ))}
              <Link className={db('chip')} to="/products?category=all">
                All shelves
              </Link>
            </div>
          </section>

          <section id="fresh-drops" data-testid="deals-of-day" aria-labelledby="home-deals-title">
            <div className={db('wrap row between')} style={{ marginBottom: 24 }}>
              <h2 className={db('d')} id="home-deals-title">
                Fresh drops.
              </h2>
              <BtnLink to="/products?category=all">All shelves</BtnLink>
            </div>
            {dealsLoading ? (
              <div className={db('wrap')}>
                <Skeletons count={4} />
              </div>
            ) : (
              <div className={db('shelf')} tabIndex={0} role="group" aria-label="Fresh drops">
                {deals.map((p) => (
                  <Card key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>

          <section
            className={db('wrap sec')}
            data-testid="trust-highlights"
            aria-labelledby="home-trust-title"
          >
            <div className={db('g')}>
              <div className={db('c5 stick')}>
                <h2 className={db('d')} id="home-trust-title">
                  Plain dealing.
                </h2>
              </div>
              <div className={db('c7')}>
                <Bullets>
                  {PROMISES.map(([a, b]) => (
                    <div key={a}>
                      <h3 className={db('t')}>{a}</h3>
                      <p className={db('m')} style={{ marginTop: 6 }}>
                        {b}
                      </p>
                    </div>
                  ))}
                </Bullets>
              </div>
            </div>
          </section>

          <section data-testid="recommended-products" aria-labelledby="home-recommendations-title">
            <div className={db('wrap row between')} style={{ marginBottom: 24 }}>
              <h2 className={db('d')} id="home-recommendations-title">
                Picked for you.
              </h2>
              <BtnLink to="/profile">Manage picks</BtnLink>
            </div>
            {picksLoading ? (
              <div className={db('wrap')}>
                <Skeletons count={4} />
              </div>
            ) : (
              <div className={db('shelf')} tabIndex={0} role="group" aria-label="Picked for you">
                {picks.map((p) => (
                  <Card key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>

          <section className={db('wrap sec')} data-testid="home-footer-cta" aria-labelledby="home-cta-title">
            <div className={db('sunrise stack')}>
              <h2 className={db('d')} id="home-cta-title" style={{ maxWidth: '12ch' }}>
                Name your price.
              </h2>
              <p className={db('m')} style={{ maxWidth: '44ch' }}>
                Tell us what you want to pay. We watch the shelf and mail you once.
              </p>
              <form
                className={db('row')}
                style={{ maxWidth: 560 }}
                onSubmit={(e) => {
                  e.preventDefault()
                  if (alertEmail.trim()) setAlertSet(true)
                }}
              >
                <label className={db('sr')} htmlFor="price-alert-email">
                  Email for price alerts
                </label>
                <input
                  {...tid('price-alert-email')}
                  className={db('in')}
                  style={{ flex: '1 1 240px' }}
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={alertEmail}
                  onChange={(e) => {
                    setAlertEmail(e.target.value)
                    setAlertSet(false)
                  }}
                />
                <Btn go type="submit" {...tid('price-alert-submit')}>
                  Set alert
                </Btn>
                {alertSet ? (
                  <p role="status" style={{ width: '100%' }}>
                    Alert set. One mail to {alertEmail}, when a price lands.
                  </p>
                ) : null}
              </form>
            </div>
          </section>
          <Foot />
        </div>
      </main>
    </div>
  )
}
