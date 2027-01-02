import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { formatINR } from '../utils/currency'

/**
 * The counter pages — Track my order, Trade-in, EMI, Service desk, Our
 * story, Work with us, Contact, Returns. Designed in the Tahoe Glass
 * system (teal hero, kolam lattice, cream paper); other themes get the
 * same structure on their base tokens. Every form works locally and
 * says plainly what happens next — this is a demo shop for automation
 * testing, so nothing here pretends to hit a live backend.
 */

function PageShell({
  testId,
  eyebrow,
  title,
  lede,
  children,
}: {
  testId: string
  eyebrow: string
  title: string
  lede: string
  children: ReactNode
}) {
  return (
    <main className="app-main tg-page" data-testid={testId}>
      <section className="tg-page-hero">
        <p className="tg-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="tg-page-lede">{lede}</p>
      </section>
      <div className="tg-page-body">{children}</div>
      <Footer />
    </main>
  )
}

function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="tg-page-card">
      {title ? <h2>{title}</h2> : null}
      {children}
    </section>
  )
}

/* ── Track my order ─────────────────────────────────────────────────────── */

export function TrackOrderPage() {
  const [orderId, setOrderId] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState<string | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setResult(
      orderId.trim()
        ? `Order ${orderId.trim().toUpperCase()} — packed at the Chennai counter and handed to the courier. The live timeline, invoice and delivery window sit in Your orders.`
        : 'Enter the order number from your invoice or SMS first.'
    )
  }

  return (
    <PageShell
      testId="page-track-order"
      eyebrow="At the counter"
      title="Track my order"
      lede="Packed, shipped, out for delivery — the whole journey, without calling anyone."
    >
      <div className="tg-page-grid">
        <Card title="Where is my parcel?">
          <form className="tg-form" data-testid="track-order-form" onSubmit={submit}>
            <div className="field">
              <label className="field-label" htmlFor="track-order-id">Order number</label>
              <input
                id="track-order-id"
                data-testid="track-order-id"
                className="input"
                placeholder="e.g. ANG-2027-1042"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="track-order-phone">Phone on the order</label>
              <input
                id="track-order-phone"
                data-testid="track-order-phone"
                className="input"
                inputMode="tel"
                placeholder="10-digit mobile"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="track-order-submit">
              Track this order
            </button>
            {result ? (
              <p className="tg-form-note" role="status" data-testid="track-order-result">
                {result}
              </p>
            ) : null}
          </form>
        </Card>
        <Card title="Already signed in?">
          <p>
            Your orders page carries the live timeline for every parcel —
            packed, shipped, out for delivery, delivered — with the invoice
            and the courier&rsquo;s 2-hour window.
          </p>
          <Link className="btn btn-secondary" to="/orders" data-testid="track-order-orders-link">
            Open your orders
          </Link>
          <ul className="tg-page-list">
            <li>Orders placed before 8 pm leave the counter the same evening.</li>
            <li>You get an SMS when the parcel is out for delivery.</li>
            <li>Cash on delivery? Keep the exact amount ready — the invoice shows it.</li>
          </ul>
        </Card>
      </div>
    </PageShell>
  )
}

/* ── Trade in ───────────────────────────────────────────────────────────── */

const TRADE_BASE: Record<string, number> = {
  Samsung: 14000,
  Apple: 26000,
  OnePlus: 12000,
  Redmi: 8000,
  Motorola: 7000,
  Other: 5000,
}

export function TradeInPage() {
  const [brand, setBrand] = useState('Samsung')
  const [age, setAge] = useState(2)
  const [condition, setCondition] = useState('good')
  const [quoted, setQuoted] = useState<number | null>(null)

  const estimate = useMemo(() => {
    const base = TRADE_BASE[brand] ?? 5000
    const ageFactor = Math.max(0.25, 1 - age * 0.18)
    const conditionFactor = condition === 'mint' ? 1 : condition === 'good' ? 0.8 : 0.5
    return Math.round((base * ageFactor * conditionFactor) / 100) * 100
  }, [brand, age, condition])

  return (
    <PageShell
      testId="page-trade-in"
      eyebrow="At the counter"
      title="Trade in your old phone"
      lede="Bring the old one, leave with the new one. The estimate below is the counter price — checked in person, honoured for 7 days."
    >
      <div className="tg-page-grid">
        <Card title="What is it worth?">
          <form
            className="tg-form"
            data-testid="trade-in-form"
            onSubmit={(e) => {
              e.preventDefault()
              setQuoted(estimate)
            }}
          >
            <div className="field">
              <label className="field-label" htmlFor="trade-brand">Brand</label>
              <select
                id="trade-brand"
                data-testid="trade-brand"
                className="input"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              >
                {Object.keys(TRADE_BASE).map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="trade-age">
                Age — {age} year{age === 1 ? '' : 's'}
              </label>
              <input
                id="trade-age"
                data-testid="trade-age"
                type="range"
                min={0}
                max={6}
                step={1}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="trade-condition">Condition</label>
              <select
                id="trade-condition"
                data-testid="trade-condition"
                className="input"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                <option value="mint">Mint — no marks, battery strong</option>
                <option value="good">Good — light wear, everything works</option>
                <option value="rough">Rough — cracks or battery issues</option>
              </select>
            </div>
            <p className="tg-estimate" data-testid="trade-estimate">
              Estimated counter value <strong>{formatINR(estimate)}</strong>
            </p>
            <button type="submit" className="btn btn-primary" data-testid="trade-submit">
              Lock this estimate
            </button>
            {quoted !== null ? (
              <p className="tg-form-note" role="status" data-testid="trade-result">
                Locked at {formatINR(quoted)} for 7 days. Bring the phone, its
                charger and a photo ID to the counter — or add it at checkout
                and we collect it at delivery.
              </p>
            ) : null}
          </form>
        </Card>
        <Card title="How it works">
          <ol className="tg-page-steps">
            <li><strong>Estimate here.</strong> No sign-up, no phone number asked.</li>
            <li><strong>We check it.</strong> Screen, battery health, IMEI — five minutes at the counter.</li>
            <li><strong>Price holds.</strong> If the phone matches your description, the estimate is the price.</li>
            <li><strong>Data wiped in front of you.</strong> Factory reset done at the counter, receipt given.</li>
          </ol>
          <p>
            Trade-in value comes straight off the new phone&rsquo;s bill, EMI
            included. <Link to="/emi">See how EMI works →</Link>
          </p>
        </Card>
      </div>
    </PageShell>
  )
}

/* ── EMI explained ──────────────────────────────────────────────────────── */

export function EmiPage() {
  const [amount, setAmount] = useState(40000)
  const [months, setMonths] = useState(12)
  const [rate, setRate] = useState(0)

  const monthly = useMemo(() => {
    if (rate === 0) return Math.round(amount / months)
    const r = rate / 1200
    return Math.round((amount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1))
  }, [amount, months, rate])
  const total = monthly * months

  return (
    <PageShell
      testId="page-emi"
      eyebrow="At the counter"
      title="EMI, explained plainly"
      lede="Split the bill over 3 to 24 months. No-cost EMI means the shelf price is the total price — the interest is on us, not hidden in the tag."
    >
      <div className="tg-page-grid">
        <Card title="Work it out">
          <form className="tg-form" data-testid="emi-form" onSubmit={(e) => e.preventDefault()}>
            <div className="field">
              <label className="field-label" htmlFor="emi-amount">
                Amount — {formatINR(amount)}
              </label>
              <input
                id="emi-amount"
                data-testid="emi-amount"
                type="range"
                min={5000}
                max={150000}
                step={1000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="emi-months">Tenure</label>
              <select
                id="emi-months"
                data-testid="emi-months"
                className="input"
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
              >
                {[3, 6, 9, 12, 18, 24].map((m) => (
                  <option key={m} value={m}>{m} months</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="emi-rate">Plan</label>
              <select
                id="emi-rate"
                data-testid="emi-rate"
                className="input"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
              >
                <option value={0}>No-cost EMI (0%)</option>
                <option value={13}>Standard EMI (13% p.a.)</option>
                <option value={16}>Standard EMI (16% p.a.)</option>
              </select>
            </div>
            <div className="tg-estimate" data-testid="emi-result">
              <p>
                <strong>{formatINR(monthly)}/month</strong> for {months} months
              </p>
              <p className="tg-estimate-sub">
                Total payable {formatINR(total)}
                {rate === 0
                  ? ' — exactly the shelf price.'
                  : ` — ${formatINR(total - amount)} over the shelf price, shown before you confirm.`}
              </p>
            </div>
          </form>
        </Card>
        <Card title="The fine print, up front">
          <ul className="tg-page-list">
            <li>Available on major credit and debit cards; eligibility is checked by your bank at checkout.</li>
            <li>No-cost EMI: we absorb the interest. The total never exceeds the shelf price.</li>
            <li>Standard EMI shows the full interest before you confirm — no surprises on the statement.</li>
            <li>Foreclosure follows your bank&rsquo;s terms; we never charge a shop-side fee.</li>
            <li>Trade-in value reduces the amount financed. <Link to="/trade-in">Estimate your old phone →</Link></li>
          </ul>
        </Card>
      </div>
    </PageShell>
  )
}

/* ── Service desk ───────────────────────────────────────────────────────── */

export function ServiceDeskPage() {
  const [sent, setSent] = useState<string | null>(null)
  return (
    <PageShell
      testId="page-service-desk"
      eyebrow="At the counter"
      title="Service desk"
      lede="Warranty claims, dead-on-arrival units, a charger that gave up — raise it here and a human replies within one working day."
    >
      <div className="tg-page-grid">
        <Card title="Raise a ticket">
          <form
            className="tg-form"
            data-testid="service-form"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              setSent(
                `Ticket raised for ${String(data.get('topic') || 'your device')}. Keep the invoice handy — we reply within one working day with the next step.`
              )
            }}
          >
            <div className="field">
              <label className="field-label" htmlFor="service-name">Your name</label>
              <input id="service-name" data-testid="service-name" name="name" className="input" required placeholder="Full name" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="service-order">Order number</label>
              <input id="service-order" data-testid="service-order" name="order" className="input" placeholder="e.g. ANG-2027-1042" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="service-topic">What happened?</label>
              <select id="service-topic" data-testid="service-topic" name="topic" className="input">
                <option>Warranty claim</option>
                <option>Dead on arrival</option>
                <option>Accessory not working</option>
                <option>Installation help</option>
                <option>Something else</option>
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="service-message">Tell us more</label>
              <textarea id="service-message" data-testid="service-message" name="message" className="input" rows={4} required placeholder="What does the device do — or not do?" />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="service-submit">
              Raise ticket
            </button>
            {sent ? (
              <p className="tg-form-note" role="status" data-testid="service-result">{sent}</p>
            ) : null}
          </form>
        </Card>
        <Card title="Before you write">
          <ul className="tg-page-list">
            <li><strong>Within 14 days?</strong> That is a return, not a repair — <Link to="/returns">returns, plainly →</Link></li>
            <li><strong>Brand warranty</strong> runs from the invoice date; the serial number is on the bill.</li>
            <li><strong>Dead on arrival</strong> units are replaced, not repaired, when reported within 7 days.</li>
            <li>Counter hours: Mon–Sat 9:30 am – 9:30 pm, Sunday 10 am – 2 pm IST.</li>
          </ul>
        </Card>
      </div>
    </PageShell>
  )
}

/* ── Our story ──────────────────────────────────────────────────────────── */

export function OurStoryPage() {
  return (
    <PageShell
      testId="page-our-story"
      eyebrow="The Angaadi"
      title="Our story"
      lede="An angaadi is the neighbourhood shop that knows your name. We just put the shelves online — and kept the counter manners."
    >
      <div className="tg-page-grid">
        <Card title="From one counter in Chennai">
          <p>
            Angaadi started as a single electronics counter where the price on
            the tag was the price on the bill, the stock count was checked by
            looking at the shelf, and a return was a conversation, not a form
            in triplicate.
          </p>
          <p>
            Online, we kept the same three rules: the landed price on the
            card, the real stock count, and returns without the runaround.
            Everything else — the glass, the kolam, the amber dot — is just
            the shopfront.
          </p>
        </Card>
        <Card title="What we will not do">
          <ul className="tg-page-list">
            <li>No countdown theatre, no fake MRP struck through for effect.</li>
            <li>No price that grows at step four of checkout.</li>
            <li>No &ldquo;only 2 left&rdquo; unless there are two left.</li>
            <li>No hiding the EMI interest in the fine print.</li>
          </ul>
          <p>
            This site is also a demo shop for automation testing — the shelves
            are real enough to test against, honest enough to shop from.
          </p>
        </Card>
      </div>
      <section className="tg-trust" aria-label="Our promises">
        <article className="tg-trust-tile">
          <span className="tg-trust-num">01</span>
          <h3>Landed price, always</h3>
          <p>GST, delivery and installation on the card.</p>
        </article>
        <article className="tg-trust-tile">
          <span className="tg-trust-num">02</span>
          <h3>Real stock counts</h3>
          <p>If the shelf says twelve, there are twelve.</p>
        </article>
        <article className="tg-trust-tile">
          <span className="tg-trust-num">03</span>
          <h3>Returns without the runaround</h3>
          <p>14 days, doorstep pickup, refund in 48 hours.</p>
        </article>
      </section>
    </PageShell>
  )
}

/* ── Work with us ───────────────────────────────────────────────────────── */

const ROLES = [
  { title: 'Counter specialist — Mobiles', place: 'Chennai · Full-time', note: 'Know phones cold, explain them warmly. Tamil and English both.' },
  { title: 'Service desk associate', place: 'Chennai · Full-time', note: 'Own warranty tickets end to end; reply like a human, within a day.' },
  { title: 'QA engineer — shop automation', place: 'Remote · Full-time', note: 'This demo shop is your playground. Break it before customers do.' },
  { title: 'Delivery partner', place: 'Chennai · Part-time', note: 'Evening windows, careful hands, exact change for COD.' },
]

export function WorkWithUsPage() {
  const [applied, setApplied] = useState<string | null>(null)
  return (
    <PageShell
      testId="page-work-with-us"
      eyebrow="The Angaadi"
      title="Work with us"
      lede="Small team, plain dealing, real shelves. If you explain gadgets the way you would to your own family, you will fit right in."
    >
      <div className="tg-page-grid">
        <Card title="Open roles">
          <ul className="tg-roles" data-testid="careers-list">
            {ROLES.map((role) => (
              <li key={role.title}>
                <div>
                  <strong>{role.title}</strong>
                  <span>{role.place}</span>
                  <p>{role.note}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  data-testid={`apply-${role.title.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                  onClick={() => setApplied(role.title)}
                >
                  Apply
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Introduce yourself">
          <form
            className="tg-form"
            data-testid="careers-form"
            onSubmit={(e) => {
              e.preventDefault()
              setApplied(applied ?? 'the team')
            }}
          >
            <div className="field">
              <label className="field-label" htmlFor="careers-name">Your name</label>
              <input id="careers-name" data-testid="careers-name" className="input" required placeholder="Full name" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="careers-email">Email</label>
              <input id="careers-email" data-testid="careers-email" type="email" className="input" required placeholder="you@example.com" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="careers-note">One line about you</label>
              <textarea id="careers-note" data-testid="careers-note" className="input" rows={3} placeholder="What you are good at, plainly." />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="careers-submit">
              Send introduction
            </button>
            {applied ? (
              <p className="tg-form-note" role="status" data-testid="careers-result">
                Nandri — noted for {applied}. We reply to every introduction
                within a week, even if the answer is &ldquo;not yet&rdquo;.
              </p>
            ) : null}
          </form>
        </Card>
      </div>
    </PageShell>
  )
}

/* ── Contact ────────────────────────────────────────────────────────────── */

export function ContactPage() {
  const [sent, setSent] = useState(false)
  return (
    <PageShell
      testId="page-contact"
      eyebrow="The Angaadi"
      title="Contact"
      lede="Questions about an order, a shelf, or a price that looks wrong — write in. A human answers within one working day."
    >
      <div className="tg-page-grid">
        <Card title="Write to the counter">
          <form
            className="tg-form"
            data-testid="contact-form"
            onSubmit={(e) => {
              e.preventDefault()
              setSent(true)
            }}
          >
            <div className="field">
              <label className="field-label" htmlFor="contact-name">Your name</label>
              <input id="contact-name" data-testid="contact-name" className="input" required placeholder="Full name" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="contact-email">Email</label>
              <input id="contact-email" data-testid="contact-email" type="email" className="input" required placeholder="you@example.com" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="contact-topic">Topic</label>
              <select id="contact-topic" data-testid="contact-topic" className="input">
                <option>An order</option>
                <option>A product question</option>
                <option>Price or billing</option>
                <option>Something else</option>
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="contact-message">Message</label>
              <textarea id="contact-message" data-testid="contact-message" className="input" rows={4} required placeholder="How can we help?" />
            </div>
            <button type="submit" className="btn btn-primary" data-testid="contact-submit">
              Send message
            </button>
            {sent ? (
              <p className="tg-form-note" role="status" data-testid="contact-result">
                Message received at the counter. Expect a reply within one
                working day.
              </p>
            ) : null}
          </form>
        </Card>
        <Card title="At the counter">
          <ul className="tg-page-list">
            <li><strong>Hours</strong> — Mon–Sat 9:30 am – 9:30 pm IST, Sunday 10 am – 2 pm.</li>
            <li><strong>Order help</strong> — <Link to="/track-order">track my order →</Link></li>
            <li><strong>Warranty &amp; repairs</strong> — <Link to="/service-desk">service desk →</Link></li>
            <li><strong>Returns</strong> — <Link to="/returns">returns, plainly →</Link></li>
          </ul>
          <p>
            Angaadi is a demo shop built for automation testing, based in
            Chennai, India. Prices in ₹, GST included.
          </p>
        </Card>
      </div>
    </PageShell>
  )
}

/* ── Returns ────────────────────────────────────────────────────────────── */

export function ReturnsPage() {
  return (
    <PageShell
      testId="page-returns"
      eyebrow="The Angaadi"
      title="Returns, plainly"
      lede="Changed your mind, wrong model, dead on arrival — 14 days, doorstep pickup, refund inside 48 hours of collection. That is the whole policy; the details below just spell it out."
    >
      <div className="tg-page-grid">
        <Card title="How a return goes">
          <ol className="tg-page-steps">
            <li><strong>Raise it</strong> from <Link to="/orders">your orders</Link> or the <Link to="/service-desk">service desk</Link> within 14 days of delivery.</li>
            <li><strong>We collect</strong> from your door — keep the box, charger and invoice together.</li>
            <li><strong>Quick check</strong> at the counter: serial number matches, accessories complete.</li>
            <li><strong>Refund in 48 hours</strong> of collection, to the original payment method. COD orders refund to your bank account.</li>
          </ol>
        </Card>
        <Card title="The honest edges">
          <ul className="tg-page-list">
            <li>Dead-on-arrival units are replaced or refunded in full — your choice.</li>
            <li>Opened earbuds and personal-care items return only if faulty, for hygiene.</li>
            <li>Damage after delivery goes through brand warranty — the <Link to="/service-desk">service desk</Link> handles it.</li>
            <li>EMI orders: the bank reverses the loan; any interest already charged follows the bank&rsquo;s terms, shown at checkout.</li>
            <li>No restocking fee. Ever. That would be drama.</li>
          </ul>
          <Link className="btn btn-secondary" to="/orders" data-testid="returns-orders-link">
            Start from your orders
          </Link>
        </Card>
      </div>
    </PageShell>
  )
}
