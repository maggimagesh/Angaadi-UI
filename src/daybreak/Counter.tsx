/* The footer pages: everything you would otherwise ask at the counter. */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { checkHealth } from '../api/health'
import { formatINR } from '../utils/currency'
import notFoundPhoto from './media/not-found.webp'
import returnsPhoto from './media/returns-doorstep.webp'
import servicePhoto from './media/service-bench.webp'
import counterPhoto from './media/story-counter.webp'
import handsPhoto from './media/story-hands.webp'
import routePhoto from './media/track-route.webp'
import tradePhoto from './media/trade-in-phones.webp'
import teamPhoto from './media/work-team.webp'
import { db, tid } from './names'
import {
  Area,
  Btn,
  BtnLink,
  Bullets,
  Empty,
  Field,
  Head,
  Line,
  Page,
  Pick,
  Problem,
  Range,
  Two,
  Wait,
  Win,
} from './ui'

/** The wide picture under a page title. `at` is the part to keep when it is cropped. */
const Scene = ({ src, alt, at }: { src: string; alt: string; at: string }) => (
  <img
    className={db('banner scene')}
    src={src}
    width={1800}
    height={1200}
    style={{ objectPosition: at }}
    alt={alt}
  />
)

/** A form with one button and one answer. */
function Ask({
  prefix,
  button,
  onSend,
  children,
}: {
  prefix: string
  button: string
  onSend: (data: FormData) => ReactNode
  children: ReactNode
}) {
  const [answer, setAnswer] = useState<ReactNode>(null)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAnswer(onSend(new FormData(e.currentTarget)))
  }
  return (
    <form className={db('stack')} data-testid={`${prefix}-form`} onSubmit={submit}>
      {children}
      <div>
        <Btn go type="submit" data-testid={`${prefix}-submit`}>
          {button}
        </Btn>
      </div>
      {answer ? (
        <p className={db('note')} role="status" data-testid={`${prefix}-result`}>
          {answer}
        </p>
      ) : null}
    </form>
  )
}
const B = ({ children }: { children: ReactNode }) => <b className={db('b')}>{children}</b>
const text = (d: FormData, k: string) => String(d.get(k) ?? '').trim()

export const TrackOrder = () => (
  <Page data-testid="page-track-order">
    <Head
      title="Where is my parcel?"
      lede="Packed, shipped, out for delivery. The whole journey, without calling anyone."
    />
    <Scene
      src={routePhoto}
      at="50% 78%"
      alt="A courier in an orange helmet riding a scooter down a quiet Chennai street, seen from above"
    />
    <Two>
      <Win title="Track an order">
        <Ask
          prefix="track-order"
          button="Track this order"
          onSend={(d) =>
            `Order ${text(d, 'order').toUpperCase()} is packed at the Chennai counter and handed to the courier. The live timeline is in Your orders.`
          }
        >
          <Field id="track-order-id" name="order" label="Order number" placeholder="ANG-2027-1042" required />
          <Field
            id="track-order-phone"
            name="phone"
            label="Phone on the order"
            inputMode="tel"
            placeholder="10-digit mobile"
          />
        </Ask>
      </Win>
      <Win title="Already signed in?">
        <Bullets>
          {[
            'Orders placed before 8 pm leave the counter the same evening.',
            'You get an SMS when the parcel is out for delivery.',
            'Paying cash? The invoice shows the exact amount.',
          ]}
        </Bullets>
        <div>
          <BtnLink to="/orders" data-testid="track-order-orders-link">
            Open your orders
          </BtnLink>
        </div>
      </Win>
    </Two>
  </Page>
)

const BASE: Record<string, number> = {
  Samsung: 14000,
  Apple: 26000,
  OnePlus: 12000,
  Redmi: 8000,
  Motorola: 7000,
  Other: 5000,
}
const WEAR: Record<string, number> = { mint: 1, good: 0.8, rough: 0.5 }
export function TradeIn() {
  const [brand, setBrand] = useState('Samsung')
  const [age, setAge] = useState(2)
  const [condition, setCondition] = useState('good')
  const estimate = Math.round((BASE[brand] * Math.max(0.25, 1 - age * 0.18) * WEAR[condition]) / 100) * 100
  return (
    <Page data-testid="page-trade-in">
      <Head
        title="Your old phone, priced."
        lede="The estimate below is the counter price, checked in person and honoured for 7 days."
      />
      <Scene
        src={tradePhoto}
        at="50% 62%"
        alt="Five phones in a row, oldest to newest, with an orange sun behind the last one"
      />
      <Two>
        <Win title="What is it worth?">
          <form className={db('stack')} data-testid="trade-in-form" onSubmit={(e) => e.preventDefault()}>
            <Pick id="trade-brand" label="Brand" value={brand} onChange={(e) => setBrand(e.target.value)}>
              {Object.keys(BASE).map((b) => (
                <option key={b}>{b}</option>
              ))}
            </Pick>
            <Range
              id="trade-age"
              label="Age"
              out={`${age} year${age === 1 ? '' : 's'}`}
              min={0}
              max={6}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
            />
            <Pick
              id="trade-condition"
              label="Condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option value="mint">Mint: no marks, battery strong</option>
              <option value="good">Good: light wear, everything works</option>
              <option value="rough">Rough: cracks or battery issues</option>
            </Pick>
          </form>
          <p className={db('big num')} data-testid="trade-estimate" aria-live="polite">
            {formatINR(estimate)}
          </p>
          <Lock key={estimate} estimate={estimate} />
        </Win>
        <Win title="How it works">
          <Bullets>
            {[
              <>
                <B>Estimate here.</B> No sign-up, no phone number asked.
              </>,
              <>
                <B>We check it.</B> Screen, battery health and IMEI, five minutes at the counter.
              </>,
              <>
                <B>The price holds.</B> If the phone matches your description, the estimate is the price.
              </>,
              <>
                <B>Data wiped in front of you.</B> Reset at the counter, receipt given.
              </>,
            ]}
          </Bullets>
          <p>
            The value comes straight off the new phone’s bill, EMI included.{' '}
            <Link to="/emi">See how EMI works</Link>
          </p>
        </Win>
      </Two>
    </Page>
  )
}
function Lock({ estimate }: { estimate: number }) {
  const [locked, setLocked] = useState(false)
  return (
    <>
      <div>
        <Btn go data-testid="trade-submit" onClick={() => setLocked(true)}>
          Lock this estimate
        </Btn>
      </div>
      {locked ? (
        <p className={db('note')} role="status" data-testid="trade-result">
          Locked at {formatINR(estimate)} for 7 days. Bring the phone, its charger and a photo ID.
        </p>
      ) : null}
    </>
  )
}

export function Emi() {
  const [amount, setAmount] = useState(40000)
  const [months, setMonths] = useState(12)
  const [rate, setRate] = useState(0)
  const r = rate / 1200
  const monthly = Math.round(r ? (amount * r * (1 + r) ** months) / ((1 + r) ** months - 1) : amount / months)
  return (
    <Page data-testid="page-emi">
      <Head
        title="EMI that adds up."
        lede="Split the bill over 3 to 24 months. On no-cost EMI the shelf price is the total price."
      />
      <Two>
        <Win title="Work it out">
          <form className={db('stack')} data-testid="emi-form" onSubmit={(e) => e.preventDefault()}>
            <Range
              id="emi-amount"
              label="Amount"
              out={formatINR(amount)}
              min={5000}
              max={150000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
            <Pick
              id="emi-months"
              label="Months"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
            >
              {[3, 6, 9, 12, 18, 24].map((m) => (
                <option key={m} value={m}>
                  {m} months
                </option>
              ))}
            </Pick>
            <Pick id="emi-rate" label="Plan" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
              <option value={0}>No-cost EMI, 0%</option>
              <option value={13}>Standard EMI, 13% a year</option>
              <option value={16}>Standard EMI, 16% a year</option>
            </Pick>
          </form>
          <div data-testid="emi-result" role="status">
            <p className={db('big num')}>{formatINR(monthly)}</p>
            <p className={db('m')}>
              a month for {months} months.{' '}
              {rate
                ? `${formatINR(monthly * months)} in total, ${formatINR(monthly * months - amount)} over the shelf price.`
                : `${formatINR(amount)} in total, exactly the shelf price.`}
            </p>
          </div>
        </Win>
        <Win title="The fine print, up front">
          <Bullets>
            {[
              'Available on major credit and debit cards. Your bank checks eligibility at checkout.',
              'No-cost EMI: we absorb the interest.',
              'Standard EMI shows the full interest before you confirm.',
              'Foreclosure follows your bank’s terms. We add no fee.',
              <>
                Trade-in value reduces the amount financed.{' '}
                <Link to="/trade-in">Estimate your old phone</Link>
              </>,
            ]}
          </Bullets>
        </Win>
      </Two>
    </Page>
  )
}

export const ServiceDesk = () => (
  <Page data-testid="page-service-desk">
    <Head title="Something broke?" lede="Raise it here and a person replies within one working day." />
    <Scene
      src={servicePhoto}
      at="50% 30%"
      alt="A phone taken apart on a repair mat, every part laid out in order, next to an orange screwdriver"
    />
    <Two>
      <Win title="Raise a ticket">
        <Ask
          prefix="service"
          button="Raise ticket"
          onSend={(d) =>
            `Ticket raised: ${text(d, 'topic').toLowerCase()}. Keep the invoice handy, we reply within one working day.`
          }
        >
          <Field id="service-name" name="name" label="Your name" autoComplete="name" required />
          <Field id="service-order" name="order" label="Order number" placeholder="ANG-2027-1042" />
          <Pick id="service-topic" name="topic" label="What happened?">
            {[
              'Warranty claim',
              'Dead on arrival',
              'Accessory not working',
              'Installation help',
              'Something else',
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Pick>
          <Area
            id="service-message"
            name="message"
            label="Tell us more"
            placeholder="What does the device do, or not do?"
            required
          />
        </Ask>
      </Win>
      <Win title="Before you write">
        <Bullets>
          {[
            <>
              <B>Within 14 days?</B> That is a return, not a repair.{' '}
              <Link to="/returns">Returns, plainly</Link>
            </>,
            <>
              <B>Brand warranty</B> runs from the invoice date. The serial number is on the bill.
            </>,
            <>
              <B>Dead on arrival</B> units are replaced, not repaired, when reported within 7 days.
            </>,
          ]}
        </Bullets>
      </Win>
    </Two>
  </Page>
)

export const OurStory = () => (
  <Page data-testid="page-our-story">
    <Head
      title="A counter, then a website."
      lede="An angaadi is the neighbourhood shop that knows your name. We put the shelves online and kept the counter manners."
    />
    <section className={db('sec g')}>
      <div className={db('c7 up')}>
        <img
          src={counterPhoto}
          width={1800}
          height={1200}
          style={{ borderRadius: 36 }}
          alt="A small electronics counter in Chennai at first light, shutter half open, an orange sun over the street"
        />
      </div>
      <div className={db('c5 stack')} style={{ alignContent: 'center' }}>
        <h2>One counter in Chennai</h2>
        <p>
          The price on the tag was the price on the bill. The stock count was checked by looking at the shelf.
          A return was a conversation, not a form in triplicate.
        </p>
        <p>
          Online we kept the same three rules: the landed price on the card, the real stock count, and returns
          without the runaround.
        </p>
      </div>
    </section>
    <section className={db('g')}>
      <div className={db('c5 stick')}>
        <h2 className={db('d')}>What we will not do.</h2>
        <img
          src={handsPhoto}
          width={1800}
          height={1200}
          loading="lazy"
          style={{ borderRadius: 36, marginTop: 32 }}
          alt="Hands passing a phone across the counter beside a blank bill and an orange pen"
        />
      </div>
      <div className={db('c7')}>
        <Bullets>
          {[
            'Countdown theatre, or an MRP invented for effect',
            'A price that grows at step four of checkout',
            '“Only 2 left”, unless there are two left',
            'EMI interest hidden in the fine print',
          ].map((t) => (
            <span key={t} className={db('t')}>
              {t}
            </span>
          ))}
        </Bullets>
        <p className={db('m')} style={{ marginTop: 24 }}>
          This site is also a demo shop for automation testing.
        </p>
      </div>
    </section>
  </Page>
)

const ROLES = [
  // The test ids come from the titles the other themes use, so the suites find the same buttons.
  [
    'Counter specialist, Mobiles',
    'Chennai, full-time',
    'Know phones cold, explain them warmly. Tamil and English both.',
    'counter-specialist-mobiles',
  ],
  [
    'Service desk associate',
    'Chennai, full-time',
    'Own warranty tickets end to end and reply within a day.',
    'service-desk-associate',
  ],
  [
    'QA engineer, shop automation',
    'Remote, full-time',
    'This demo shop is your playground. Break it before customers do.',
    'qa-engineer-shop-automation',
  ],
  [
    'Delivery partner',
    'Chennai, part-time',
    'Evening windows, careful hands, exact change.',
    'delivery-partner',
  ],
]
export function WorkWithUs() {
  const [role, setRole] = useState('Any role')
  return (
    <Page data-testid="page-work-with-us">
      <Head
        title="Work with us."
        lede="If you explain gadgets the way you would to your own family, you will fit right in."
      />
      <Scene
        src={teamPhoto}
        at="50% 62%"
        alt="Three people talking across a shop counter, one wearing an orange lanyard"
      />
      <Two>
        <Win title="Open roles">
          <div data-testid="careers-list">
            {ROLES.map(([title, place, note, slug]) => (
              <div key={slug} className={db('line')} style={{ alignItems: 'center' }}>
                <div>
                  <h3>{title}</h3>
                  <p className={db('m')}>{place}</p>
                  <p>{note}</p>
                </div>
                <Btn
                  data-testid={`apply-${slug}`}
                  onClick={() => {
                    setRole(title)
                    document.getElementById('careers-name')?.focus()
                  }}
                >
                  Apply
                </Btn>
              </div>
            ))}
          </div>
        </Win>
        <Win title="Introduce yourself">
          <Ask
            prefix="careers"
            button="Send introduction"
            onSend={() =>
              `Nandri, noted for ${role === 'Any role' ? 'the team' : role}. We reply to every introduction within a week.`
            }
          >
            <Pick
              id="careers-role"
              name="role"
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {['Any role', ...ROLES.map(([t]) => t)].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Pick>
            <Field id="careers-name" name="name" label="Full name" autoComplete="name" required />
            <Field
              id="careers-email"
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
            <Area
              id="careers-note"
              name="note"
              label="One line about you"
              placeholder="What you are good at, plainly."
            />
          </Ask>
        </Win>
      </Two>
    </Page>
  )
}

export const Contact = () => (
  <Page data-testid="page-contact">
    <Head
      title="Write to the counter."
      lede="An order, a shelf, or a price that looks wrong. A person answers within one working day."
    />
    <Two>
      <Win title="Your message">
        <Ask
          prefix="contact"
          button="Send message"
          onSend={() => 'Message received at the counter. Expect a reply within one working day.'}
        >
          <Field id="contact-name" name="name" label="Full name" autoComplete="name" required />
          <Field
            id="contact-email"
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
          <Pick id="contact-topic" name="topic" label="Topic">
            {['An order', 'A product question', 'Price or billing', 'Something else'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Pick>
          <Area id="contact-message" name="message" label="Message" placeholder="How can we help?" required />
        </Ask>
      </Win>
      <Win title="Hours">
        <dl>
          <Line k="Monday to Saturday">9:30 am to 9:30 pm</Line>
          <Line k="Sunday">10 am to 2 pm</Line>
          <Line k="Time zone">IST</Line>
        </dl>
        <Bullets>
          {[
            <Link to="/track-order">Track my order</Link>,
            <Link to="/service-desk">Warranty and repairs</Link>,
            <Link to="/returns">Returns, plainly</Link>,
          ]}
        </Bullets>
      </Win>
    </Two>
  </Page>
)

export const Returns = () => (
  <Page data-testid="page-returns">
    <Head
      title="Returns, plainly."
      lede="14 days, doorstep pickup, refund inside 48 hours of collection. That is the whole policy."
    />
    <Scene
      src={returnsPhoto}
      at="50% 90%"
      alt="A plain parcel on an orange doormat outside a front door"
    />
    <Two>
      <Win title="How a return goes">
        <ol className={db('steps')}>
          {[
            [
              'Raise it',
              <>
                From <Link to="/orders">your orders</Link>, within 14 days of delivery.
              </>,
            ],
            ['We collect', 'Keep the box, charger and invoice together.'],
            ['Quick check', 'Serial number matches, accessories complete.'],
            [
              'Refund in 48 hours',
              'To the original payment method. Cash orders refund to your bank account.',
            ],
          ].map(([t, d], i) => (
            <li key={i} className={db(i < 3 ? 'ok' : 'now')}>
              <span>
                <B>{t}</B>
                <br />
                {d}
              </span>
            </li>
          ))}
        </ol>
        <div>
          <BtnLink go to="/orders" data-testid="returns-orders-link">
            Start from your orders
          </BtnLink>
        </div>
      </Win>
      <Win title="The honest edges">
        <Bullets>
          {[
            'Dead-on-arrival units are replaced or refunded in full, your choice.',
            'Opened earbuds and personal-care items return only if faulty, for hygiene.',
            <>
              Damage after delivery goes through brand warranty. <Link to="/service-desk">Service desk</Link>
            </>,
            'On EMI orders the bank reverses the loan. Interest already charged follows the bank’s terms.',
            'No restocking fee.',
          ]}
        </Bullets>
      </Win>
    </Two>
  </Page>
)

type HealthState = { status?: string; message?: string; error?: string } | null
export function Health() {
  const [state, setState] = useState<HealthState>(null)
  const check = async () => {
    setState(null)
    try {
      const r = await checkHealth()
      setState({ status: r.status, message: r.message, error: r.error?.message })
    } catch (e) {
      setState({ error: e instanceof Error ? e.message : 'The health check did not answer.' })
    }
  }
  useEffect(() => {
    void check()
  }, [])
  return (
    <Page {...tid('health-page')}>
      <h1 className={db('d')} {...tid('health-title')}>
        System status
      </h1>
      <div style={{ marginTop: 48 }}>
        <Win {...tid('health-card')}>
          {!state ? (
            <div {...tid('health-loading')}>
              <Wait text="Asking the API" />
            </div>
          ) : state.error ? (
            <div className={db('stack')} {...tid('health-error')}>
              <Problem title="The API did not answer.">
                <p {...tid('health-error-message')}>Error: {state.error}</p>
              </Problem>
              <div>
                <Btn go {...tid('health-retry')} onClick={() => void check()}>
                  Check again
                </Btn>
              </div>
            </div>
          ) : (
            <div className={db('stack')} {...tid('health-success')}>
              <p {...tid('health-status')}>
                <B>Status:</B> {state.status || 'Unknown'}
              </p>
              <p {...tid('health-message')}>
                <B>Message:</B> {state.message || 'No message'}
              </p>
              <div>
                <Btn go {...tid('health-refresh')} onClick={() => void check()}>
                  Check again
                </Btn>
              </div>
            </div>
          )}
        </Win>
      </div>
    </Page>
  )
}

export const Missing = () => (
  <Page data-testid="not-found">
    <Empty photo={notFoundPhoto} title="That page is not here." body="The link may be old, or mistyped.">
      <BtnLink go to="/">
        Back to the shop
      </BtnLink>
      <BtnLink to="/playground">Open the playground</BtnLink>
    </Empty>
  </Page>
)
