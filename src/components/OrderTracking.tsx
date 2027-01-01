import type { OrderTracking as OrderTrackingData } from '../api/orders'
import {
  TRACKING_STEPS,
  formatTrackingDate,
  formatTrackingDateTime,
  isTerminalTrackingStatus,
  trackingStatusLabel,
} from '../lib/orderStatus'

type Props = {
  tracking?: OrderTrackingData | null
  /** Demo controls; omit both to render a read-only timeline. */
  onAdvance?: () => void
  onCancel?: () => void
  busy?: boolean
}

/**
 * Delivery tracking timeline: the placed → delivered steps with completed
 * and current states, plus tracking id, carrier and estimated delivery.
 * Styling uses the shared CSS variables, so every theme re-points it.
 */
export function OrderTracking({ tracking, onAdvance, onCancel, busy }: Props) {
  if (!tracking) {
    return (
      <section className="checkout-section" data-testid="order-tracking">
        <h2>Tracking</h2>
        <p className="checkout-hint" style={{ margin: 0 }}>
          Tracking will appear here once the order is confirmed.
        </p>
      </section>
    )
  }

  const cancelled = tracking.currentStatus === 'cancelled'
  const terminal = isTerminalTrackingStatus(tracking.currentStatus)
  const currentIndex = TRACKING_STEPS.indexOf(
    tracking.currentStatus as (typeof TRACKING_STEPS)[number]
  )
  const historyByStatus = new Map(tracking.history.map((entry) => [entry.status, entry]))
  const eta = tracking.deliveredAt
    ? `Delivered ${formatTrackingDate(tracking.deliveredAt)}`
    : formatTrackingDate(tracking.estimatedDeliveryDate)

  return (
    <section className="checkout-section" data-testid="order-tracking">
      <h2>Tracking</h2>

      <div className="tracking-meta">
        <div>
          <span className="kicker">Tracking ID</span>
          <div data-testid="tracking-id" style={{ fontFamily: 'monospace', fontSize: 13 }}>
            {tracking.trackingId}
          </div>
        </div>
        <div>
          <span className="kicker">Carrier</span>
          <div data-testid="tracking-carrier">{tracking.carrier}</div>
        </div>
        <div>
          <span className="kicker">{tracking.deliveredAt ? 'Delivered' : 'Estimated delivery'}</span>
          <div data-testid="tracking-eta">{eta || 'To be confirmed'}</div>
        </div>
        <div>
          <span className="kicker">Status</span>
          <div data-testid="tracking-current-status">{trackingStatusLabel(tracking.currentStatus)}</div>
        </div>
      </div>

      {cancelled ? (
        <div className="state-block state-error" style={{ padding: 14, marginTop: 16 }} data-testid="tracking-step-cancelled">
          <div className="state-label">Cancelled</div>
          <p style={{ margin: 0, fontSize: 13 }}>
            This order was cancelled
            {historyByStatus.get('cancelled')?.at
              ? ` on ${formatTrackingDateTime(historyByStatus.get('cancelled')?.at)}`
              : ''}
            .
          </p>
        </div>
      ) : null}

      <ol className="tracking-steps">
        {TRACKING_STEPS.map((status, index) => {
          const entry = historyByStatus.get(status)
          const completed = !cancelled && (entry?.completed || index < currentIndex)
          const current = !cancelled && index === currentIndex
          const stateClass = completed ? ' is-completed' : current ? ' is-current' : ''
          return (
            <li
              key={status}
              className={`tracking-step${stateClass}`}
              data-testid={`tracking-step-${status}`}
              aria-current={current ? 'step' : undefined}
            >
              <span className="tracking-dot" aria-hidden="true" />
              <span className="tracking-step-body">
                <span className="tracking-step-label">{entry?.label || trackingStatusLabel(status)}</span>
                {entry?.at ? (
                  <span className="tracking-step-at">{formatTrackingDateTime(entry.at)}</span>
                ) : current ? (
                  <span className="tracking-step-at">In progress</span>
                ) : null}
              </span>
            </li>
          )
        })}
      </ol>

      {(onAdvance || onCancel) && !terminal ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
          {onAdvance ? (
            <button
              type="button"
              className="btn btn-primary"
              data-testid="tracking-advance"
              disabled={busy}
              onClick={onAdvance}
            >
              {busy ? 'Updating…' : 'Advance status'}
            </button>
          ) : null}
          {onCancel ? (
            <button
              type="button"
              className="btn btn-secondary"
              data-testid="tracking-cancel"
              disabled={busy}
              onClick={onCancel}
            >
              Cancel order
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
