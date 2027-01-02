/* Basket, checkout, confirmation: the three steps between a shelf and a doorbell. */
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SLOTS, useCheckout } from '../hooks/useCheckout'
import { useConfirmation } from '../hooks/useConfirmation'
import { formatTrackingDate, isCod, paymentMethodLabel, trackingStatusLabel } from '../lib/orderStatus'
import { calculateSummary, formatMoney, lineTotal, type PricingSummary } from '../lib/pricing'
import { useCartStore } from '../store/cart'
import { useWishlistStore } from '../store/wishlist'
import { deliveryDate } from '../utils/delivery'
import { formatINR } from '../utils/currency'
import { artUrl, scene } from './art'
import { db, tid } from './names'
import { Btn, BtnLink, Check, Empty, Field, Head, Icon, Line, Page, Problem, Two, Wait, Win } from './ui'

const SHELVES = '/products?category=all'
const pic = (name: string, seed: string | number, image?: string | null) => artUrl({ image, name, seed })

function Sums({
  pricing,
  prefix,
  count,
  total,
  totalLabel = 'Total',
}: {
  pricing: PricingSummary
  prefix: string
  count: number
  total?: number
  totalLabel?: string
}) {
  return (
    <dl>
      <Line k="MRP total" testId={`${prefix}-mrp`}>
        {formatMoney(pricing.mrpTotal)}
      </Line>
      {pricing.youSave > 0 ? (
        <Line k="You save" testId={`${prefix}-discount`}>
          −{formatMoney(pricing.youSave)}
        </Line>
      ) : null}
      <Line k={`Subtotal, ${count} item${count === 1 ? '' : 's'}`} testId={`${prefix}-subtotal`}>
        {formatMoney(pricing.subtotal)}
      </Line>
      <Line
        testId={`${prefix}-delivery`}
        k={
          <>
            Delivery
            {pricing.amountToFreeDelivery > 0 ? (
              <span style={{ display: 'block' }} data-testid={`${prefix}-free-delivery-hint`}>
                Free with {formatMoney(pricing.amountToFreeDelivery)} more
              </span>
            ) : pricing.slotFee > 0 ? (
              <span style={{ display: 'block' }}>Includes {formatMoney(pricing.slotFee)} for the slot</span>
            ) : null}
          </>
        }
      >
        {pricing.deliveryFee === 0 ? 'Free' : formatMoney(pricing.deliveryFee)}
      </Line>
      <Line k="GST, included" testId={`${prefix}-gst`}>
        <span data-testid={`${prefix}-tax-included`}>{formatMoney(pricing.taxIncluded)}</span>
      </Line>
      <Line k={totalLabel} sum testId={`${prefix}-total`}>
        {formatMoney(total ?? pricing.total)}
      </Line>
    </dl>
  )
}

export function Cart() {
  const { items, fetchServerCart, updateQty, removeItem, clear } = useCartStore()
  const count = useCartStore((s) => s.totalItems)()
  const save = useWishlistStore((s) => s.add)
  const [coupon, setCoupon] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const pricing = calculateSummary(
    items.map(({ price, oldPrice, qty, freeDelivery }) => ({ price, oldPrice, qty, freeDelivery })),
  )

  useEffect(() => {
    void fetchServerCart()
  }, [fetchServerCart])

  if (items.length === 0) {
    return (
      <Page data-testid="cart-page">
        <Head title="Your basket" />
        <Empty
          photo={scene('empty-basket')}
          title="Nothing in here yet."
          body="Anything you add waits here, at the price you saw."
        >
          <BtnLink go to={SHELVES}>
            Browse the shelves
          </BtnLink>
          <BtnLink to="/wishlist">Open your wishlist</BtnLink>
        </Empty>
      </Page>
    )
  }
  return (
    <Page data-testid="cart-page">
      <Head
        title="Your basket"
        lede={`${count} item${count === 1 ? '' : 's'}, delivering to Chennai 600001.`}
      />
      <div className={db('g')} style={{ marginTop: 56 }}>
        <div className={db('c8 stack')}>
          <Win>
            {items.map((item) => (
              <article key={item.id} className={db('item')} data-testid={`cart-line-${item.id}`}>
                <img src={pic(item.name, item.id, item.image)} alt="" />
                <div>
                  <h3>{item.name}</h3>
                  <p className={db('m')}>
                    {[item.brand, item.options?.storage, item.options?.color].filter(Boolean).join(', ')}
                  </p>
                  <p className={db('m')}>
                    {formatINR(item.price)} each. Delivery by{' '}
                    {deliveryDate(item.freeDelivery || pricing.deliveryBase === 0 ? 2 : 4)}
                  </p>
                  <div className={db('row')} style={{ marginTop: 10 }}>
                    <div className={db('qty')}>
                      <button
                        type="button"
                        className={db('ico')}
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={item.qty <= 1}
                        onClick={() => updateQty(item.id, item.qty - 1)}
                      >
                        <Icon n="minus" />
                      </button>
                      <output className={db('num')}>{item.qty}</output>
                      <button
                        type="button"
                        className={db('ico')}
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateQty(item.id, item.qty + 1)}
                      >
                        <Icon n="plus" />
                      </button>
                    </div>
                    <button
                      type="button"
                      className={db('link')}
                      onClick={() => {
                        const { id, name, brand, image, price, oldPrice } = item
                        save({ id, name, brand, image, price, oldPrice, inStock: true })
                        void removeItem(id)
                      }}
                    >
                      Save for later
                    </button>
                    <button
                      type="button"
                      className={db('link')}
                      aria-label={`Remove ${item.name} from basket`}
                      onClick={() => void removeItem(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className={db('t num')}>{formatINR(lineTotal(item))}</p>
              </article>
            ))}
          </Win>
          <div className={db('row')}>
            <BtnLink to={SHELVES}>Continue shopping</BtnLink>
            <Btn onClick={clear}>Empty the basket</Btn>
          </div>
        </div>
        <aside className={db('c4 stick')} aria-label="Order summary">
          <Win title="Summary">
            <Sums pricing={pricing} prefix="cart-summary" count={count} />
            <form
              className={db('row')}
              onSubmit={(e) => {
                e.preventDefault()
                const code = coupon.trim().toUpperCase()
                setNote(code ? `${code} is not valid on this basket.` : 'Enter a code first.')
              }}
            >
              <input
                {...tid('cart-coupon')}
                className={db('in')}
                style={{ flex: 1 }}
                aria-label="Coupon code"
                placeholder="Coupon code"
                value={coupon}
                onChange={(e) => {
                  setCoupon(e.target.value)
                  setNote(null)
                }}
              />
              <Btn type="submit">Apply</Btn>
              {note ? (
                <p className={db('err')} role="status">
                  {note}
                </p>
              ) : null}
            </form>
            <Check {...tid('cart-gift')}>This order contains a gift</Check>
            <BtnLink go wide to="/checkout" data-testid="cart-checkout">
              Check out
            </BtnLink>
          </Win>
        </aside>
      </div>
    </Page>
  )
}

const radio = { type: 'radio' as const }

function Option({
  testId,
  title,
  note,
  side,
  ...input
}: {
  testId: string
  title: ReactNode
  note: ReactNode
  side?: ReactNode
  name: string
  value?: string
  checked: boolean
  disabled?: boolean
  onChange: () => void
}) {
  return (
    <label className={db('pick')} data-testid={testId}>
      <span className={db('ck')}>
        <input {...radio} {...input} />
      </span>
      <span style={{ flex: 1 }}>
        <b className={db('b')}>{title}</b>
        <br />
        <span className={db('m')}>{note}</span>
      </span>
      {side ? <span className={db('b num')}>{side}</span> : null}
    </label>
  )
}

export function Checkout() {
  const c = useCheckout()
  if (!c.isAuthenticated) {
    return (
      <Page>
        <Head title="Check out" />
        <Empty title="Sign in to check out." body="Your addresses and orders live on your account.">
          <BtnLink go to="/login">
            Sign in
          </BtnLink>
          <BtnLink to="/cart">Back to the basket</BtnLink>
        </Empty>
      </Page>
    )
  }
  if (c.items.length === 0) {
    return (
      <Page>
        <Head title="Check out" />
        <Empty title="There is nothing to check out." body="Your basket is empty.">
          <BtnLink go to={SHELVES}>
            Browse the shelves
          </BtnLink>
        </Empty>
      </Page>
    )
  }

  const { form, formErrors, paymentMethod, pendingOrder, razorpaySession, selectedAddress: home } = c
  const cod = paymentMethod === 'cod'
  const paid = pendingOrder?.status === 'paid'
  const toPay = pendingOrder ? Number(pendingOrder.total) : c.total
  const field = (
    id: string,
    key: Exclude<keyof typeof form, 'isDefault'>,
    label: string,
    extra: Partial<Parameters<typeof Field>[0]> = {},
  ) => (
    <Field
      id={`checkout-${id}`}
      label={label}
      error={formErrors[key]}
      value={form[key] ?? ''}
      onChange={(e) => c.setForm({ ...form, [key]: e.target.value })}
      {...extra}
    />
  )
  const step = (n: 1 | 2 | 3, title: string, note: string, off: boolean) => (
    <button
      type="button"
      className={db('step')}
      disabled={off}
      aria-current={c.step === n ? 'step' : undefined}
      data-testid={`checkout-step-${n}`}
      onClick={() => c.setStep(n)}
    >
      <span className={db('t num')}>{n}</span>
      <span>
        <b className={db('b')}>{title}</b>
        <br />
        <span className={db('m')}>{note}</span>
      </span>
    </button>
  )

  return (
    <Page {...tid('checkout-page')}>
      <Head title="Check out" lede="Nothing is charged until you confirm." />
      <div className={db('row')} style={{ marginTop: 32 }}>
        {step(1, 'Where', home ? `${home.city} ${home.pincode}` : 'Pick an address', false)}
        {step(
          2,
          'When',
          c.chosenSlot ? `${c.chosenSlot.day} ${c.chosenSlot.window}` : 'Choose a window',
          !c.addressSaved,
        )}
        {step(3, 'Payment', paid ? 'Paid' : cod ? 'Cash on delivery' : 'Razorpay', !c.slot)}
      </div>

      <div className={db('g')} style={{ marginTop: 32 }}>
        <div className={db('c8 stack')} style={{ gap: 24 }}>
          <Win title="Where to?">
            {c.step !== 1 ? (
              <div className={db('row between')}>
                <p>
                  {home?.fullName}, {home?.phone}
                  <br />
                  {[home?.line1, home?.line2, `${home?.city} ${home?.pincode}`, home?.state]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <Btn onClick={() => c.setStep(1)}>Change</Btn>
              </div>
            ) : c.addressesLoading ? (
              <Wait text="Loading your addresses" />
            ) : (
              <>
                {c.addressesError ? <Problem>{c.addressesError}</Problem> : null}
                {!c.showAddForm && c.addresses.length > 0 ? (
                  <>
                    {c.addresses.map((a) => (
                      <Option
                        key={a.id}
                        testId={`checkout-address-${a.id}`}
                        name="delivery-address"
                        checked={c.selectedAddressId === a.id}
                        onChange={() => c.setSelectedAddressId(a.id)}
                        title={`${a.fullName}, ${a.phone}`}
                        note={[a.line1, a.line2, `${a.city} ${a.pincode}`, a.state]
                          .filter(Boolean)
                          .join(', ')}
                        side={a.isDefault ? 'Default' : undefined}
                      />
                    ))}
                    <div className={db('row')}>
                      <Btn
                        go
                        data-testid="checkout-address-save"
                        disabled={!c.selectedAddressId}
                        onClick={c.useSelectedAddress}
                      >
                        Deliver here
                      </Btn>
                      <Btn onClick={() => c.setShowAddForm(true)}>Add another address</Btn>
                    </div>
                  </>
                ) : (
                  <form
                    className={db('stack')}
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault()
                      void c.saveNewAddress()
                    }}
                  >
                    <div className={db('g')} style={{ gap: 16 }}>
                      <div className={db('c6')}>
                        {field('name', 'fullName', 'Full name', { autoComplete: 'name' })}
                      </div>
                      <div className={db('c6')}>
                        {field('phone', 'phone', 'Phone', { inputMode: 'tel', autoComplete: 'tel' })}
                      </div>
                      {field('line1', 'line1', 'Flat and street', { autoComplete: 'address-line1' })}
                      {field('line2', 'line2', 'Area or landmark', { autoComplete: 'address-line2' })}
                      <div className={db('c4')}>
                        {field('city', 'city', 'City', { autoComplete: 'address-level2' })}
                      </div>
                      <div className={db('c4')}>
                        {field('state', 'state', 'State', { autoComplete: 'address-level1' })}
                      </div>
                      <div className={db('c4')}>
                        {field('pincode', 'pincode', 'Pin code', {
                          inputMode: 'numeric',
                          autoComplete: 'postal-code',
                        })}
                      </div>
                    </div>
                    <div className={db('row')}>
                      <Btn go type="submit" data-testid="checkout-address-save" disabled={c.savingAddress}>
                        {c.savingAddress ? 'Saving' : 'Use this address'}
                      </Btn>
                      {c.addresses.length > 0 ? (
                        <Btn onClick={() => c.setShowAddForm(false)}>Use a saved address</Btn>
                      ) : null}
                    </div>
                  </form>
                )}
              </>
            )}
          </Win>

          <div className={db(c.addressSaved ? '' : 'locked')}>
            <Win title="When?">
              {c.addressSaved ? null : <p className={db('m')}>This opens once we know where.</p>}
              {SLOTS.map((s) => (
                <Option
                  key={s.id}
                  testId={`checkout-slot-${s.id}`}
                  name="delivery-slot"
                  value={s.id}
                  checked={c.slot === s.id}
                  disabled={!c.addressSaved}
                  onChange={() => {
                    c.setSlot(s.id)
                    c.setStep(3)
                  }}
                  title={`${s.day}, ${s.window}`}
                  note={s.note}
                  side={s.fee === 0 ? 'Free' : formatINR(s.fee)}
                />
              ))}
            </Win>
          </div>

          <div className={db(c.slot ? '' : 'locked')}>
            <Win title="How will you pay?" {...tid('checkout-payment-section')}>
              {(
                [
                  ['razorpay', 'Razorpay', 'UPI, cards, netbanking and wallets, in test mode'],
                  ['cod', 'Cash on delivery', 'Pay in cash when your order arrives'],
                ] as const
              ).map(([v, title, note]) => (
                <Option
                  key={v}
                  testId={`checkout-payment-${v}`}
                  name="payment-method"
                  value={v}
                  checked={paymentMethod === v}
                  disabled={c.placingOrder || paid}
                  onChange={() => c.setPaymentMethod(v)}
                  title={title}
                  note={note}
                />
              ))}
              {c.slot ? (
                <>
                  {c.orderError ? (
                    <Problem
                      title={cod ? 'We could not place the order.' : 'We could not start the payment.'}
                    >
                      <p>{c.orderError}</p>
                      <Btn onClick={cod ? () => void c.placeCodOrder() : c.retryPayment}>Try again</Btn>
                    </Problem>
                  ) : c.placingOrder ? (
                    <Wait text={cod ? 'Placing your order' : 'Preparing your order'} />
                  ) : null}
                  {paid ? (
                    <Wait text={`Order ${pendingOrder.orderNumber} is paid. Opening your confirmation`} />
                  ) : null}
                  {!cod && c.paymentFailed && !paid ? (
                    <Problem title="The payment did not go through.">
                      <p>
                        {c.paymentFailedReason || 'It was cancelled or declined.'} Your basket is as you left
                        it.
                      </p>
                      <Btn go onClick={c.retryPayment} disabled={c.placingOrder}>
                        Try payment again
                      </Btn>
                    </Problem>
                  ) : null}
                  {!cod &&
                  !c.placingOrder &&
                  !c.orderError &&
                  !c.paymentFailed &&
                  !paid &&
                  razorpaySession ? (
                    razorpaySession.demo ? (
                      <div className={db('note stack')} data-testid="razorpay-demo-panel">
                        <p>
                          <b className={db('b')}>Demo payment.</b>{' '}
                          {c.gatewayFallbackReason ?? 'The API has no Razorpay keys yet.'} Choose how this one
                          ends.
                        </p>
                        <div className={db('row')}>
                          <Btn
                            go
                            data-testid="razorpay-demo-success"
                            disabled={c.capturing}
                            onClick={() => void c.handleDemoOutcome(true)}
                          >
                            {c.capturing ? 'Processing' : 'Payment succeeds'}
                          </Btn>
                          <Btn
                            data-testid="razorpay-demo-fail"
                            disabled={c.capturing}
                            onClick={() => void c.handleDemoOutcome(false)}
                          >
                            Payment fails
                          </Btn>
                        </div>
                      </div>
                    ) : (
                      <Btn
                        go
                        wide
                        key={c.attempt}
                        data-testid="razorpay-pay"
                        disabled={c.capturing}
                        onClick={() => void c.openRazorpayCheckout()}
                      >
                        {c.capturing ? 'Verifying payment' : `Pay ${formatMoney(c.total)}`}
                      </Btn>
                    )
                  ) : null}
                  {cod && !paid ? (
                    <Btn
                      go
                      wide
                      data-testid="checkout-place-order"
                      disabled={c.placingOrder}
                      onClick={() => void c.placeCodOrder()}
                    >
                      {c.placingOrder ? 'Placing your order' : 'Place order'}
                    </Btn>
                  ) : null}
                </>
              ) : null}
            </Win>
          </div>
        </div>

        <aside className={db('c4 stick')} aria-label="Order summary">
          <Win title="Review">
            {c.orderLines.map((l) => (
              <div key={l.id} className={db('hit')} style={{ padding: 0 }}>
                <img src={pic(l.name, l.id, l.image)} alt="" />
                <span>
                  {l.name}
                  <br />
                  <span className={db('m num')}>
                    {l.qty} for {formatMoney(l.line)}
                  </span>
                </span>
              </div>
            ))}
            <Sums
              pricing={c.pricing}
              prefix="checkout-summary"
              count={c.totalItems}
              total={toPay}
              totalLabel={cod ? 'To pay on delivery' : 'To pay'}
            />
            {c.user?.emailId ? <p className={db('m')}>The confirmation goes to {c.user.emailId}.</p> : null}
          </Win>
        </aside>
      </div>
    </Page>
  )
}

export function Confirmation() {
  const { orderId, order, tracking, loading, error } = useConfirmation()
  const navigate = useNavigate()
  if (!orderId || error || (!loading && !order)) {
    return (
      <Page>
        <Empty
          title={orderId ? 'We could not open that order.' : 'There is no order to show.'}
          body={orderId ? error || 'Something went wrong.' : 'This page appears right after you place one.'}
        >
          <Btn go onClick={() => navigate(orderId ? '/orders' : '/cart')}>
            {orderId ? 'Your orders' : 'Back to the basket'}
          </Btn>
          <BtnLink to={SHELVES}>Continue shopping</BtnLink>
        </Empty>
      </Page>
    )
  }
  if (!order) {
    return (
      <Page>
        <Head title="One moment" />
        <Wait text="Loading your order" />
      </Page>
    )
  }
  const cod = isCod(order.paymentMethod)
  const eta = tracking?.deliveredAt
    ? `Delivered ${formatTrackingDate(tracking.deliveredAt)}`
    : formatTrackingDate(tracking?.estimatedDeliveryDate)
  const { address } = order
  return (
    <Page {...tid('checkout-confirmation')}>
      <Head
        title="Nandri. It is yours."
        lede={
          <>
            Order <span data-testid="confirmation-order-number">{order.orderNumber}</span> is placed.
          </>
        }
      />
      <Two>
        <Win title="What happens next">
          <ol className={db('steps')}>
            <li className={db('now')}>
              <span>
                <b className={db('b')}>Packed in Chennai</b>
                <br />
                <span className={db('m')}>Today, by 8 pm</span>
              </span>
            </li>
            <li>
              <span>
                <b className={db('b')}>With the courier</b>
                <br />
                <span className={db('m')}>The next morning</span>
              </span>
            </li>
            <li>
              <span>
                <b className={db('b')}>Out for delivery</b>
                <br />
                <span className={db('m')}>You get an SMS with a two-hour window</span>
              </span>
            </li>
          </ol>
          <div>
            <BtnLink go to={`/orders/${order.id}`} data-testid="confirmation-track-order">
              Track this order
            </BtnLink>
          </div>
        </Win>
        <Win title="Your order">
          {order.items.map((i) => (
            <div key={i.id} className={db('hit')} style={{ padding: 0 }}>
              <img src={pic(i.productName, i.productId ?? i.productName, i.productImage)} alt="" />
              <span>
                {i.productName} <span className={db('m num')}>× {i.quantity}</span>
              </span>
            </div>
          ))}
          <dl>
            <Line k="Arriving">
              <span data-testid="confirmation-tracking-eta">
                {eta || order.deliverySlot || 'Standard delivery'}
              </span>
              {eta && order.deliverySlot ? `, ${order.deliverySlot}` : ''}
            </Line>
            {tracking ? (
              <>
                <Line k="Tracking ID" testId="confirmation-tracking-id">
                  {tracking.trackingId}
                </Line>
                <Line k="Status" testId="confirmation-tracking-status">
                  {[trackingStatusLabel(tracking.currentStatus), tracking.carrier].filter(Boolean).join(', ')}
                </Line>
              </>
            ) : null}
            {address ? (
              <Line k="Delivering to">
                {address.line1}, {address.city} {address.pincode}
              </Line>
            ) : null}
            <Line k="Payment">{paymentMethodLabel(order.paymentMethod)}</Line>
            <Line k={cod ? 'To pay on delivery' : 'Paid'} sum>
              {formatMoney(Number(order.total))}
            </Line>
          </dl>
          <p>
            <Link to={SHELVES}>Continue shopping</Link>
          </p>
        </Win>
      </Two>
    </Page>
  )
}
