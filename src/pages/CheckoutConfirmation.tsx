import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { EmptyState } from '../components/States'
import { formatMoney } from '../lib/pricing'
import { isCod, paymentMethodLabel, formatTrackingDate, trackingStatusLabel } from '../lib/orderStatus'
import { getOrder, getOrderTracking, type Order, type OrderTracking } from '../api/orders'
import { currentTheme } from '../data/catalog'

/**
 * `/checkout/confirmation`.
 *
 * Checkout hands over `{ orderId }` in router state once Razorpay verification
 * succeeds; this page re-fetches the order from the API rather than trusting
 * the navigation state alone, so a refresh or a shared link still resolves.
 */

export default function CheckoutConfirmation() {
  const location = useLocation()
  const orderId = (location.state as { orderId?: string } | null)?.orderId

  const [order, setOrder] = useState<Order | null>(null)
  const [tracking, setTracking] = useState<OrderTracking | null>(null)
  const [loading, setLoading] = useState(!!orderId)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) return
    let cancelled = false
    setLoading(true)
    Promise.all([getOrder(orderId), getOrderTracking(orderId)]).then(([orderRes, trackingRes]) => {
      if (cancelled) return
      if (orderRes.error || !orderRes.data) {
        setError(orderRes.error?.message || 'Could not load this order')
      } else {
        setOrder(orderRes.data)
        setTracking(trackingRes.data ?? orderRes.data.tracking ?? null)
      }
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [orderId])

  if (!orderId) {
    return (
      <main className="app-main">
        <div className="checkout-bar">
          <Link to="/" className="brand" style={{ color: 'var(--color-navy)' }}>
            angaadi
          </Link>
          <span style={{ color: 'var(--color-neutral-700)' }}>Order confirmation</span>
        </div>
        <div style={{ padding: '24px 0 40px' }}>
          <EmptyState
            title="There is no order to show."
            body="You reach this page after placing an order. Nothing has been placed in this session."
            actions={[
              { label: 'Back to cart', variant: 'primary', href: '/cart' },
              { label: 'Continue shopping', href: '/products?category=all' },
            ]}
          />
        </div>
        <Footer />
      </main>
    )
  }

  if (loading) {
    return (
      <main className="app-main">
        <div className="checkout-bar">
          <Link to="/" className="brand" style={{ color: 'var(--color-navy)' }}>
            angaadi
          </Link>
          <span style={{ color: 'var(--color-neutral-700)' }}>Order confirmation</span>
        </div>
        <div style={{ padding: '24px 0 40px' }}>
          <p style={{ color: 'var(--color-neutral-700)' }}>Loading your order…</p>
        </div>
        <Footer />
      </main>
    )
  }

  if (error || !order) {
    return (
      <main className="app-main">
        <div className="checkout-bar">
          <Link to="/" className="brand" style={{ color: 'var(--color-navy)' }}>
            angaadi
          </Link>
          <span style={{ color: 'var(--color-neutral-700)' }}>Order confirmation</span>
        </div>
        <div style={{ padding: '24px 0 40px' }}>
          <EmptyState
            title="Couldn't load that order."
            body={error || 'Something went wrong.'}
            actions={[
              { label: 'View your orders', variant: 'primary', href: '/orders' },
              { label: 'Continue shopping', href: '/products?category=all' },
            ]}
          />
        </div>
        <Footer />
      </main>
    )
  }

  const address = order.address
  const cod = isCod(order.paymentMethod)
  const eta = tracking?.deliveredAt
    ? `Delivered ${formatTrackingDate(tracking.deliveredAt)}`
    : formatTrackingDate(tracking?.estimatedDeliveryDate)

  return (
    <main className="app-main" id="checkout-confirmation" data-testid="checkout-confirmation">
      <div className="checkout-bar">
        <Link to="/" className="brand" style={{ color: 'var(--color-navy)' }}>
          angaadi
        </Link>
        <span style={{ color: 'var(--color-neutral-700)' }}>Order confirmation</span>
      </div>

      <div className="confirmation">
        <div className="confirmation-main">
          <div className="kicker kicker-accent">Order placed</div>
          {currentTheme() === 'liquid-glass' ? (
            <p className="tg-confirm-title">Nandri. Order placed.</p>
          ) : null}
          <h1 data-testid="confirmation-order-number">{order.orderNumber}</h1>
          <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--color-neutral-800)' }}>
            {cod
              ? 'Cash on Delivery — pay when your order arrives'
              : `Paid by ${paymentMethodLabel(order.paymentMethod)}`}
          </p>

          <table className="table">
            <tbody>
              <tr>
                <td style={{ width: '45%', color: 'var(--color-neutral-700)' }}>Arriving</td>
                <td>
                  <strong data-testid="confirmation-tracking-eta">
                    {eta || order.deliverySlot || 'Standard delivery'}
                  </strong>
                  {eta && order.deliverySlot ? (
                    <span style={{ color: 'var(--color-neutral-700)' }}> · {order.deliverySlot}</span>
                  ) : null}
                </td>
              </tr>
              {tracking ? (
                <>
                  <tr>
                    <td style={{ color: 'var(--color-neutral-700)' }}>Tracking ID</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }} data-testid="confirmation-tracking-id">
                      {tracking.trackingId}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--color-neutral-700)' }}>Status</td>
                    <td data-testid="confirmation-tracking-status">
                      {trackingStatusLabel(tracking.currentStatus)}
                      {tracking.carrier ? ` · ${tracking.carrier}` : ''}
                    </td>
                  </tr>
                </>
              ) : null}
              <tr>
                <td style={{ color: 'var(--color-neutral-700)' }}>Delivering to</td>
                <td>
                  {address ? `${address.line1}, ${address.city} ${address.pincode}` : '—'}
                </td>
              </tr>
              <tr>
                <td style={{ color: 'var(--color-neutral-700)' }}>Items</td>
                <td>{order.items.map((i) => `${i.productName} × ${i.quantity}`).join(' · ')}</td>
              </tr>
              <tr>
                <td style={{ color: 'var(--color-neutral-700)' }}>{cod ? 'To pay on delivery' : 'Paid'}</td>
                <td className="num">{formatMoney(Number(order.total))}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
            <Link
              className="btn btn-primary"
              to={`/orders/${order.id}`}
              data-testid="confirmation-track-order"
            >
              Track this order
            </Link>
            <Link className="btn btn-secondary" to="/products?category=all">
              Continue shopping
            </Link>
          </div>
        </div>

        <div className="confirmation-next">
          <div className="kicker">What happens next</div>
          <div className="confirmation-step">
            <span className="n">01</span>
            <span className="d">Packed at the Chennai warehouse — today, by 20:00.</span>
          </div>
          <div className="confirmation-step">
            <span className="n">02</span>
            <span className="d">Handed to the courier the following morning.</span>
          </div>
          <div className="confirmation-step">
            <span className="n">03</span>
            <span className="d">Out for delivery — you get an SMS with a 2-hour window.</span>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
