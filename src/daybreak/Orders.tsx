import { Link } from 'react-router-dom'
import type { OrderTracking } from '../api/orders'
import { useOrderDetails } from '../hooks/useOrderDetails'
import { useOrders } from '../hooks/useOrders'
import {
  formatTrackingDate,
  formatTrackingDateTime,
  isTerminalTrackingStatus,
  orderStatusLabel,
  paymentMethodLabel,
  trackingStatusLabel,
  TRACKING_STEPS,
} from '../lib/orderStatus'
import { formatMoney } from '../lib/pricing'
import { artUrl } from './art'
import { db, tid } from './names'
import { Btn, BtnLink, Empty, Head, Line, Page, Problem, Two, Wait, Win } from './ui'

const pic = (i: { productName: string; productId?: number | string | null; productImage?: string | null }) =>
  artUrl({ image: i.productImage, name: i.productName, seed: i.productId ?? i.productName })

const arrival = (t?: OrderTracking | null) =>
  t?.currentStatus === 'cancelled'
    ? ''
    : t?.deliveredAt
      ? `Delivered ${formatTrackingDate(t.deliveredAt)}`
      : t?.estimatedDeliveryDate
        ? `Arriving ${formatTrackingDate(t.estimatedDeliveryDate)}`
        : ''

export function Orders() {
  const { isAuthenticated, orders, loading, error } = useOrders()
  return (
    <Page {...tid('orders-page')}>
      <Head title="Your orders" lede="Live parcels and everything you have bought." />
      {!isAuthenticated ? (
        <Empty title="Sign in to see your orders." body="They live on your account.">
          <BtnLink go to="/login">
            Sign in
          </BtnLink>
        </Empty>
      ) : loading ? (
        <div style={{ marginTop: 56 }}>
          <Wait text="Loading your orders" />
        </div>
      ) : error ? (
        <div style={{ marginTop: 56 }}>
          <Problem title="We could not load your orders.">
            <p>{error}</p>
            <Btn onClick={() => window.location.reload()}>Try again</Btn>
          </Problem>
        </div>
      ) : orders.length === 0 ? (
        <Empty title="No orders yet." body="Once you place one, you can follow it from here.">
          <BtnLink go to="/products?category=all">
            Browse the shelves
          </BtnLink>
        </Empty>
      ) : (
        <div className={db('stack')} style={{ marginTop: 56, gap: 24 }} {...tid('orders-list')}>
          {orders.map((o) => (
            <Win key={o.id} {...tid(`order-${o.id}`)}>
              <div className={db('item')} style={{ padding: 0, border: 0 }}>
                {o.items[0] ? <img src={pic(o.items[0])} alt="" /> : <span />}
                <div>
                  <h2>
                    <span data-testid={`order-tracking-status-${o.id}`}>
                      {o.tracking
                        ? trackingStatusLabel(o.tracking.currentStatus)
                        : orderStatusLabel(o.status)}
                    </span>
                  </h2>
                  {arrival(o.tracking) ? (
                    <p data-testid={`order-tracking-eta-${o.id}`}>{arrival(o.tracking)}</p>
                  ) : null}
                  <p>{o.items.map((i) => i.productName).join(', ')}</p>
                  <p className={db('m num')}>
                    {o.orderNumber}, placed {formatTrackingDate(o.created_at)}, {formatMoney(Number(o.total))}
                  </p>
                </div>
                <BtnLink to={`/orders/${o.id}`} data-testid={`order-view-${o.id}`}>
                  View details
                </BtnLink>
              </div>
            </Win>
          ))}
        </div>
      )}
    </Page>
  )
}

function Tracking({
  tracking: t,
  busy,
  act,
}: {
  tracking: OrderTracking | null
  busy: boolean
  act: (a: 'advance' | 'cancel') => Promise<void>
}) {
  if (!t) {
    return (
      <Win title="Tracking" data-testid="order-tracking">
        <p className={db('m')}>This starts once the order is confirmed.</p>
      </Win>
    )
  }
  const cancelled = t.currentStatus === 'cancelled'
  const here = TRACKING_STEPS.indexOf(t.currentStatus as (typeof TRACKING_STEPS)[number])
  const past = new Map(t.history.map((h) => [h.status, h]))
  return (
    <Win title="Tracking" data-testid="order-tracking">
      <dl>
        <Line k="Status" testId="tracking-current-status">
          {trackingStatusLabel(t.currentStatus)}
        </Line>
        <Line k={t.deliveredAt ? 'Delivered' : 'Expected'} testId="tracking-eta">
          {formatTrackingDate(t.deliveredAt || t.estimatedDeliveryDate) || 'To be confirmed'}
        </Line>
        <Line k="Carrier" testId="tracking-carrier">
          {t.carrier}
        </Line>
        <Line k="Tracking ID" testId="tracking-id">
          {t.trackingId}
        </Line>
      </dl>
      {cancelled ? (
        <p className={db('note')} data-testid="tracking-step-cancelled">
          This order was cancelled
          {past.get('cancelled')?.at ? ` on ${formatTrackingDateTime(past.get('cancelled')?.at)}` : ''}.
        </p>
      ) : null}
      <ol className={db('steps')}>
        {TRACKING_STEPS.map((s, i) => {
          const entry = past.get(s)
          const done = !cancelled && (entry?.completed || i < here)
          const now = !cancelled && i === here
          return (
            <li
              key={s}
              className={db(now && !t.deliveredAt ? 'now' : done || now ? 'ok' : '')}
              data-testid={`tracking-step-${s}`}
              aria-current={now ? 'step' : undefined}
            >
              <span>
                <b className={db('b')}>{entry?.label || trackingStatusLabel(s)}</b>
                {entry?.at ? (
                  <>
                    <br />
                    <span className={db('m')}>{formatTrackingDateTime(entry.at)}</span>
                  </>
                ) : null}
              </span>
            </li>
          )
        })}
      </ol>
      {isTerminalTrackingStatus(t.currentStatus) ? null : (
        <div className={db('row')}>
          <Btn data-testid="tracking-advance" disabled={busy} onClick={() => void act('advance')}>
            {busy ? 'Updating' : 'Advance status'}
          </Btn>
          <Btn data-testid="tracking-cancel" disabled={busy} onClick={() => void act('cancel')}>
            Cancel order
          </Btn>
        </div>
      )}
    </Win>
  )
}

export function OrderDetails() {
  const {
    order: o,
    tracking,
    trackingBusy,
    trackingError,
    loading,
    error,
    handleTrackingAction,
  } = useOrderDetails()
  if (loading || error || !o) {
    return (
      <Page {...tid('order-details-page')}>
        {loading ? (
          <Wait text="Loading your order" />
        ) : (
          <Empty
            title="We could not find that order."
            body={error || 'It may belong to a different account.'}
          >
            <BtnLink go to="/orders">
              Back to your orders
            </BtnLink>
          </Empty>
        )}
      </Page>
    )
  }
  const a = o.address
  const money = (v: unknown) => formatMoney(Number(v))
  return (
    <Page {...tid('order-details-page')}>
      <nav className={db('crumbs')} aria-label="Breadcrumb">
        <Link to="/orders">Your orders</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{o.orderNumber}</span>
      </nav>
      <Head
        title={arrival(tracking) || orderStatusLabel(o.status)}
        lede={
          <>
            Order <span data-testid="order-details-number">{o.orderNumber}</span>, placed{' '}
            {formatTrackingDateTime(o.created_at)}.
          </>
        }
      />
      <Two>
        <div className={db('stack')}>
          <Tracking tracking={tracking} busy={trackingBusy} act={handleTrackingAction} />
          {trackingError ? <Problem data-testid="tracking-error">{trackingError}</Problem> : null}
        </div>
        <div className={db('stack')} style={{ gap: 24 }}>
          <Win title="Items">
            {o.items.map((i) => (
              <div key={i.id} className={db('hit')} style={{ padding: 0 }}>
                <img src={pic(i)} alt="" />
                <span>
                  {i.productName}
                  <br />
                  <span className={db('m num')}>
                    {i.quantity} for {money(i.total)}
                  </span>
                </span>
              </div>
            ))}
          </Win>
          <Win title="Delivery">
            <p>
              {a
                ? [a.fullName, a.phone, a.line1, a.line2, `${a.city} ${a.pincode}`, a.state]
                    .filter(Boolean)
                    .join(', ')
                : 'No address on this order.'}
            </p>
            {o.deliverySlot ? <p className={db('m')}>{o.deliverySlot}</p> : null}
          </Win>
          <Win title="Payment">
            <dl>
              <Line k="Method">{paymentMethodLabel(o.paymentMethod)}</Line>
              <Line k="Status">{orderStatusLabel(o.status)}</Line>
              {o.gatewayPaymentId ? <Line k="Razorpay ID">{o.gatewayPaymentId}</Line> : null}
              {o.mrpTotal != null ? (
                <Line k="MRP total" testId="order-summary-mrp">
                  {money(o.mrpTotal)}
                </Line>
              ) : null}
              {Number(o.youSave) > 0 ? (
                <Line k="You saved" testId="order-summary-discount">
                  −{money(o.youSave)}
                </Line>
              ) : null}
              <Line k="Subtotal" testId="order-summary-subtotal">
                {money(o.subtotal)}
              </Line>
              <Line k="Delivery" testId="order-summary-delivery">
                {Number(o.deliveryFee) === 0 ? 'Free' : money(o.deliveryFee)}
              </Line>
              <Line k="GST, included" testId="order-summary-gst">
                <span data-testid="order-summary-tax-included">{money(o.taxIncluded ?? o.tax)}</span>
              </Line>
              <Line k="Total" sum testId="order-summary-total">
                {money(o.total)}
              </Line>
            </dl>
            {o.status === 'payment_failed' ? (
              <BtnLink go to="/checkout">
                Try checkout again
              </BtnLink>
            ) : null}
          </Win>
        </div>
      </Two>
    </Page>
  )
}
