/**
 * Shared labels for order payment statuses and delivery tracking statuses,
 * so the orders list, order details and confirmation all say the same thing.
 */

export type TrackingStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'

/** The happy-path tracking steps, in order. `cancelled` is terminal, off-path. */
export const TRACKING_STEPS: Exclude<TrackingStatus, 'cancelled'>[] = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
]

export const TRACKING_STATUS_LABELS: Record<TrackingStatus, string> = {
  placed: 'Order placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending_payment: 'Payment pending',
  paid: 'Paid',
  payment_failed: 'Payment failed',
  cod_pending: 'Cash on delivery',
  placed: 'Order placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function isTrackingStatus(status?: string | null): status is TrackingStatus {
  return !!status && status in TRACKING_STATUS_LABELS
}

export function isTerminalTrackingStatus(status?: string | null): boolean {
  return status === 'delivered' || status === 'cancelled'
}

function humanize(status: string): string {
  const text = status.replace(/_/g, ' ').trim()
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : status
}

export function trackingStatusLabel(status?: string | null): string {
  if (!status) return ''
  return isTrackingStatus(status) ? TRACKING_STATUS_LABELS[status] : humanize(status)
}

export function orderStatusLabel(status?: string | null): string {
  if (!status) return ''
  return ORDER_STATUS_LABELS[status] ?? humanize(status)
}

export function paymentMethodLabel(method?: string | null): string {
  switch ((method || '').toLowerCase()) {
    case 'cod':
    case 'cash_on_delivery':
    case 'cash on delivery':
      return 'Cash on Delivery'
    case 'razorpay':
      return 'Razorpay'
    default:
      return method ? humanize(method) : 'Razorpay'
  }
}

export function isCod(method?: string | null): boolean {
  return ['cod', 'cash_on_delivery', 'cash on delivery'].includes((method || '').toLowerCase())
}

export function formatTrackingDate(iso?: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatTrackingDateTime(iso?: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
