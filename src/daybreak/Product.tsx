import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { mockRatingDistribution, mockReviews } from '../data/mockData'
import { STORAGE_OPTIONS, useProductDetails } from '../hooks/useProductDetails'
import { deliveryDate } from '../utils/delivery'
import { formatINR } from '../utils/currency'
import { ART, artOf, LIVE, ownPhoto } from './art'
import { Card, Rating } from './Card'
import type { LiveKind, Viewer } from './stage'
import { db } from './names'
import { Btn, BtnLink, Bullets, Empty, Icon, Line, Page, Range, Reveal } from './ui'

/** What the slider under each 3D product does. */
const ACTIONS: Partial<Record<LiveKind, { label: string; max: number; start: number }>> = {
  laptop: { label: 'Lid', max: 1, start: 1 },
  phone: { label: 'Take apart', max: 1, start: 0 },
  audio: { label: 'Take apart', max: 1, start: 0 },
  watch: { label: 'Time', max: 12, start: 10.15 },
}

/** Published specs for the five products the home page takes apart. */
const SPECS: [RegExp, Record<string, string>][] = [
  [
    /MacBook Air M3/,
    {
      Display: '13.6-inch Liquid Retina',
      Processor: 'Apple M3',
      Memory: '16 GB',
      Battery: 'Up to 18 hours',
      Weight: '1.24 kg',
    },
  ],
  [
    /Pixel 8a/,
    {
      Display: '6.1-inch OLED, 120 Hz',
      Processor: 'Google Tensor G3',
      Camera: '64 MP main, 13 MP ultrawide',
      Battery: '4,492 mAh',
      'Water resistance': 'IP67',
    },
  ],
  [
    /WH-CH520/,
    {
      Type: 'On-ear, wireless',
      Driver: '30 mm',
      Battery: 'Up to 50 hours',
      Connectivity: 'Bluetooth 5.2, two devices at once',
      Weight: '147 g',
    },
  ],
  [
    /Watch Series 9/,
    {
      Display: 'Always-on Retina, up to 2,000 nits',
      Processor: 'Apple S9',
      Battery: 'Up to 18 hours',
      'Water resistance': '50 m',
      Case: '45 mm aluminium',
    },
  ],
  [
    /Bravia XR/,
    {
      Display: '55-inch 4K LED',
      Processor: 'Cognitive Processor XR',
      Software: 'Google TV',
      Connectivity: 'HDMI, Wi-Fi, Bluetooth',
    },
  ],
]

const clock = (t: number) => {
  const minutes = Math.round(t * 60)
  return `${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`
}

function Live({ kind, name, still }: { kind: LiveKind; name: string; still: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const [failed, setFailed] = useState(false)
  const action = ACTIONS[kind]
  const [value, setValue] = useState(action?.start ?? 0)

  useEffect(() => {
    let dead = false
    import('./stage')
      .then(async ({ Viewer }) => {
        await document.fonts.load('600 40px "Mona Sans Daybreak"').catch(() => undefined)
        if (dead || !canvas.current) return
        viewer.current = new Viewer(canvas.current, kind)
        canvas.current.dataset.ready = 'true'
      })
      .catch(() => {
        if (!dead) setFailed(true)
      })
    return () => {
      dead = true
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [kind])

  if (failed) return <img src={still} alt={name} />
  return (
    <>
      <canvas
        ref={canvas}
        tabIndex={0}
        role="img"
        data-testid="product-3d"
        aria-label={`${name} in 3D. Drag, or use the left and right arrow keys, to turn it.`}
      />
      {action ? (
        <div className={db('ctl')}>
          <Range
            id="viewer-act"
            label={action.label}
            out={kind === 'watch' ? clock(value) : `${Math.round(value * 100)}%`}
            min={0}
            max={action.max}
            step={0.01}
            value={value}
            onChange={(e) => {
              const v = Number(e.target.value)
              setValue(v)
              viewer.current?.set(v)
            }}
          />
        </div>
      ) : (
        <p className={db('ctl m')}>Drag to turn</p>
      )}
    </>
  )
}

const gigabytes = (s: string) => {
  const m = /(\d+)\s*(GB|TB)/i.exec(s)
  return m ? Number(m[1]) * (m[2].toUpperCase() === 'TB' ? 1024 : 1) : 0
}

/** Departments whose products plug in or charge. */
const GADGETS = new Set([1, 2, 3, 4, 6, 11, 21])

export default function Product() {
  const d = useProductDetails()
  const { product: p } = d
  if (d.loading) {
    return (
      <Page>
        <div className={db('g')} role="status" aria-label="Loading product">
          <div className={`${db('c7')}`}>
            <div className={db('skel')} style={{ aspectRatio: '1/.92' }} />
          </div>
          <div className={db('c5')}>
            <div className={db('skel')} style={{ aspectRatio: '1/1.2' }} />
          </div>
        </div>
      </Page>
    )
  }
  if (d.error || !p) {
    return (
      <Page>
        <Empty
          title="We could not open that product."
          body="The link may be old, or the product has sold through."
        >
          <Btn go onClick={() => void d.loadProduct()}>
            Try again
          </Btn>
          <Btn onClick={d.backToCategory}>Back to the shelf</Btn>
        </Empty>
      </Page>
    )
  }

  // "Pixel 8a · 8 GB / 128 GB" and "Galaxy M35 (8GB RAM, 128GB)" carry the configuration in the title, as does "Vivobook 15, Core i5, 16GB RAM".
  const [, name, tail = ''] = /^(.+?)(?: · | \(|, )(.+)$/.exec(p.productname) ?? ['', p.productname]
  const spec = tail.replace(/\)$/, '').split(' · ').join(', ')
  const photo = ownPhoto(p.imageurl)
  const art = artOf({ image: p.imageurl, name: p.productname, categoryId: p.categoryid, seed: p.id })
  const live = photo ? undefined : LIVE[art]

  // Storage is a choice only on things that have some, starting from the size in the title.
  const sizes = spec.match(/\d+\s*(?:GB|TB)/g) ?? []
  const listed = sizes.length > 1 ? sizes[sizes.length - 1] : undefined
  const storages =
    listed && (live === 'phone' || live === 'laptop' || live === 'tablet')
      ? [
          { value: STORAGE_OPTIONS[0].value, label: listed, premium: 0 },
          ...STORAGE_OPTIONS.slice(1)
            .filter((o) => gigabytes(o.value) > gigabytes(listed))
            .map((o) => ({ ...o, label: o.value.replace(/(GB|TB)/, ' $1') })),
        ]
      : []

  const details: Record<string, string> = {
    Brand: p.brand,
    Model: name,
    ...(spec ? { Configuration: spec } : {}),
    ...Object.fromEntries(d.specRows.filter((r) => r.label !== 'Memory').map((r) => [r.label, r.value])),
    ...SPECS.find(([n]) => n.test(p.productname))?.[1],
    Warranty: `1 year, ${p.brand} India`,
    'In the box': GADGETS.has(p.categoryid)
      ? 'Device, charger where the brand includes one, GST invoice'
      : 'The product and its GST invoice',
    Returns: '14 days, doorstep pickup',
  }
  const features = p.keyfeatures?.['Key Features'] ?? []
  const totalRated = Object.values(mockRatingDistribution).reduce((a, b) => a + b, 0) || 1
  const shelf = `/products?categoryId=${p.categoryid}&category=${p.categories?.slug || 'all'}`

  return (
    <Page data-testid="product-page">
      <nav className={db('crumbs')} aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={shelf}>{p.categories?.description || p.categories?.categoryname || 'Products'}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{name}</span>
      </nav>

      <div className={db('g')}>
        <div className={db('c7')}>
          <div className={db(`view${live ? '' : ' still'}`)}>
            {live ? (
              <Live key={`${p.id}-${live}`} kind={live} name={name} still={ART[art]} />
            ) : (
              <img src={photo ?? ART[art]} alt={name} />
            )}
          </div>
        </div>
        <div className={db('c5 stack')} style={{ gap: 22 }}>
          <div>
            <p className={db('b m')}>{p.brand}</p>
            <h1 className={db(name.length > 14 ? 'long' : '')} style={{ margin: '8px 0 16px' }}>
              <Reveal key={name} text={name} />
            </h1>
            {spec ? <p>{spec}</p> : null}
            <Rating rating={d.rating} count={d.ratingsCount} />
          </div>
          <div>
            <p>
              <span className={db('t num')} data-testid="product-price">
                {formatINR(d.price)}
              </span>{' '}
              {d.savings > 0 ? (
                <>
                  <s className={db('num')}>{formatINR(d.oldPrice)}</s>{' '}
                  <span className={db('off')}>{Math.round((d.savings / d.oldPrice) * 100)}% off</span>
                </>
              ) : null}
            </p>
            <p className={db('m')}>
              Includes GST. {p.freedelivery || d.price >= 499 ? 'Delivery is free.' : 'Delivery is ₹49.'} EMI
              from {formatINR(d.price / 24)} a month.
            </p>
          </div>
          {storages.length > 1 ? (
            <div className={db('f')}>
              <span id="storage-label">Storage</span>
              <div className={db('chips')} role="group" aria-labelledby="storage-label">
                {storages.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    className={db('chip')}
                    aria-pressed={d.storage === o.value}
                    onClick={() => d.setStorage(o.value)}
                  >
                    {o.label}
                    {o.premium ? ` +${formatINR(o.premium)}` : ''}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <div className={db('row')}>
            <div className={db('qty')}>
              <button
                type="button"
                className={db('ico')}
                aria-label="Decrease quantity"
                disabled={d.quantity <= 1}
                onClick={() => d.setQuantity((q) => Math.max(1, q - 1))}
              >
                <Icon n="minus" />
              </button>
              <output className={db('num')} aria-live="polite">
                {d.quantity}
              </output>
              <button
                type="button"
                className={db('ico')}
                aria-label="Increase quantity"
                disabled={d.inStock && d.quantity >= p.stock}
                onClick={() => d.setQuantity((q) => q + 1)}
              >
                <Icon n="plus" />
              </button>
            </div>
            <span className={db(d.inStock ? 'm' : 'b')}>
              {d.inStock ? `${p.stock} on the shelf` : 'Out of stock'}
            </span>
          </div>
          <div className={db('stack')} style={{ gap: 12 }}>
            <Btn
              go
              wide
              disabled={!d.inStock}
              done="In your basket"
              data-testid="product-add"
              onClick={d.addToCart}
            >
              {d.inStock ? 'Add to basket' : 'Out of stock'}
            </Btn>
            <Btn
              wide
              disabled={!d.inStock}
              data-testid="product-buy"
              onClick={() => {
                d.addToCart()
                d.navigate('/cart')
              }}
            >
              Buy now
            </Btn>
          </div>
          <div className={db('row')}>
            <button
              type="button"
              className={db('chip')}
              aria-pressed={d.wishlisted}
              aria-label={d.wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={() =>
                d.wishToggle({
                  id: p.id,
                  name: p.productname,
                  brand: p.brand,
                  image: d.images[0],
                  price: d.price,
                  oldPrice: d.oldPrice || undefined,
                  inStock: d.inStock,
                  categoryId: p.categoryid,
                })
              }
            >
              {d.wishlisted ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              className={db('chip')}
              aria-pressed={d.comparing}
              aria-label="Add to compare"
              onClick={() => {
                const ok = d.compareToggle({
                  id: p.id,
                  name: p.productname,
                  brand: p.brand,
                  image: d.images[0],
                  price: d.price,
                  rating: d.rating,
                  ratingsCount: d.ratingsCount,
                  categoryId: p.categoryid,
                  specs: Object.fromEntries(Object.entries(details).slice(2)),
                })
                if (!ok) d.openSuccess('Four is the limit. Remove one first.')
              }}
            >
              {d.comparing ? 'In compare' : 'Compare'}
            </button>
          </div>
          <p className={db('note')}>
            {d.inStock ? `Delivery by ${deliveryDate(p.freedelivery ? 2 : 4)} to Chennai 600001. ` : ''}Cash
            on delivery available. Sold by Angaadi Retail.
          </p>
        </div>
      </div>

      <section className={db('sec g')} id="specifications">
        <div className={db('c5 stick')}>
          <h2 className={db('d')}>The details.</h2>
        </div>
        <dl className={db('c7')}>
          {Object.entries(details).map(([k, v]) => (
            <Line key={k} k={k}>
              {v}
            </Line>
          ))}
        </dl>
      </section>

      <section className={db('sec g')}>
        <div className={db('c5 stick')}>
          <h2 className={db('d')}>Checked first.</h2>
        </div>
        <div className={db('c7 stack')} style={{ gap: 24 }}>
          {[p.description, p.productdetails].filter(Boolean).map((t) => (
            <p key={t}>{t}</p>
          ))}
          {features.length ? <Bullets>{features}</Bullets> : null}
        </div>
      </section>

      <section className={db('sec g')} id="reviews">
        <div className={db('c5 stack')}>
          <h2 className={db('sr')}>Reviews</h2>
          <p className={db('big num')}>{d.rating > 0 ? d.rating.toFixed(1) : 'New'}</p>
          <p className={db('m')}>
            {d.rating > 0
              ? `from ${d.ratingsCount.toLocaleString('en-IN')} ratings`
              : 'Nobody has rated this yet.'}
          </p>
          {d.rating > 0
            ? (['five', 'four', 'three', 'two', 'one'] as const).map((key, i) => {
                const share = Math.round(((mockRatingDistribution[key] ?? 0) / totalRated) * 100)
                return (
                  <p key={key} className={db('star')}>
                    <span className={db('num')}>{5 - i} ★</span>
                    <i style={{ ['--v' as string]: `${share}%` }} />
                    <span className={db('m num')}>{share}%</span>
                  </p>
                )
              })
            : null}
        </div>
        <div className={db('c7')}>
          <p className={db('m')}>Sample reviews, for testing.</p>
          <Bullets>
            {mockReviews.map((r) => (
              <Fragment key={r.id}>
                <h3>
                  {r.headline} <span className={db('m num')}>★ {r.rating}</span>
                </h3>
                <p>{r.body}</p>
                <p className={db('m')}>
                  {r.userName}
                  {r.verifiedPurchase ? ', verified purchase' : ''}, {r.date}
                </p>
              </Fragment>
            ))}
          </Bullets>
        </div>
      </section>

      {d.related.length ? (
        <section>
          <div className={db('row between')} style={{ marginBottom: 24 }}>
            <h2 className={db('d')}>Side by side.</h2>
            <BtnLink to="/compare">Open compare</BtnLink>
          </div>
          <div className={db('cards')}>
            {d.related.map((r) => (
              <Card
                key={r.id}
                product={{
                  id: r.id,
                  title: r.productname,
                  brand: r.brand,
                  price: parseFloat(r.price) || 0,
                  oldPrice: parseFloat(r.oldprice) || undefined,
                  rating: parseFloat(r.starrating) || undefined,
                  ratingsCount: r.ratingscount,
                  stockCount: r.stock,
                  inStock: r.stock === undefined || r.stock > 0,
                  freeDelivery: r.freedelivery,
                  categoryId: r.categoryid,
                }}
              />
            ))}
          </div>
        </section>
      ) : null}
    </Page>
  )
}
