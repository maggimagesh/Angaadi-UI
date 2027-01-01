import { buildApiUrl } from '../lib/api'
import type { TrackingStatus } from '../lib/orderStatus'
import { getAuthTokenCookie } from '../utils/token'
import type { Address } from './address'

export type OrderItem = {
  id: string
  productId: number | null
  productName: string
  productImage: string | null
  price: string
  quantity: number
  total: string
}

export type TrackingHistoryEntry = {
  status: TrackingStatus | string
  label: string
  at: string | null
  completed: boolean
}

export type OrderTracking = {
  trackingId: string
  carrier: string
  currentStatus: TrackingStatus | string
  estimatedDeliveryDate: string | null
  deliveredAt: string | null
  history: TrackingHistoryEntry[]
}

export type Order = {
  id: string
  orderNumber: string
  status: 'pending_payment' | 'paid' | 'payment_failed' | string
  subtotal: string
  youSave?: string | number | null
  mrpTotal?: string | number | null
  deliveryFee: string
  /** GST already included in the subtotal (informational). */
  tax: string
  taxIncluded?: string | number | null
  total: string
  deliverySlot: string | null
  slotId?: string | null
  paymentMethod: string
  paymentStatus: 'pending' | 'completed' | 'failed' | string
  gatewayOrderId: string | null
  gatewayPaymentId: string | null
  created_at: string
  updated_at?: string | null
  items: OrderItem[]
  address: Address | null
  tracking?: OrderTracking | null
}

export type ApiResult<T> = { data?: T; error?: { message: string } }

function getAuthHeaders(): Record<string, string> {
  const token = getAuthTokenCookie()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

function errorMessage(json: unknown, fallback: string): string {
  const body = json as { error?: string; message?: string } | null
  return body?.error || body?.message || fallback
}

/**
 * The one place the tracking endpoint path is built
 * (GET/POST /api/v1/orders/:id/tracking) — change it here only.
 */
export const TRACKING_PATH = (orderId: string): string =>
  `/orders/${encodeURIComponent(orderId)}/tracking`

function extractTracking(json: unknown): OrderTracking | undefined {
  const body = json as
    | { tracking?: OrderTracking; order?: Order; currentStatus?: string }
    | null
  if (!body) return undefined
  if (body.tracking) return body.tracking
  if (body.order?.tracking) return body.order.tracking
  if (body.currentStatus) return body as unknown as OrderTracking
  return undefined
}

export async function createOrder(input: {
  addressId: string
  deliverySlot?: string
  slotId?: string
  paymentMethod?: 'razorpay' | 'cod' | string
}): Promise<ApiResult<Order>> {
  try {
    const res = await fetch(buildApiUrl('/orders'), {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const json = await res.json()
    if (!res.ok) return { error: { message: errorMessage(json, 'Failed to place order') } }
    return { data: json.order as Order }
  } catch {
    return { error: { message: 'Failed to place order' } }
  }
}

export async function listOrders(): Promise<ApiResult<Order[]>> {
  try {
    const res = await fetch(buildApiUrl('/orders'), { method: 'GET', headers: getAuthHeaders() })
    const json = await res.json()
    if (!res.ok) return { error: { message: errorMessage(json, 'Failed to load orders') } }
    return { data: (json?.orders || []) as Order[] }
  } catch {
    return { error: { message: 'Failed to load orders' } }
  }
}

export async function getOrder(orderId: string): Promise<ApiResult<Order>> {
  try {
    const res = await fetch(buildApiUrl(`/orders/${orderId}`), { method: 'GET', headers: getAuthHeaders() })
    const json = await res.json()
    if (!res.ok) return { error: { message: errorMessage(json, 'Failed to load order') } }
    return { data: json.order as Order }
  } catch {
    return { error: { message: 'Failed to load order' } }
  }
}

export async function getOrderTracking(orderId: string): Promise<ApiResult<OrderTracking>> {
  try {
    const res = await fetch(buildApiUrl(TRACKING_PATH(orderId)), {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    const json = await res.json()
    if (!res.ok) return { error: { message: errorMessage(json, 'Failed to load tracking') } }
    const tracking = extractTracking(json)
    if (!tracking) return { error: { message: 'Tracking is not available for this order yet' } }
    return { data: tracking }
  } catch {
    return { error: { message: 'Failed to load tracking' } }
  }
}

async function postTrackingAction(
  orderId: string,
  action: 'advance' | 'cancel'
): Promise<ApiResult<OrderTracking>> {
  try {
    const res = await fetch(buildApiUrl(TRACKING_PATH(orderId)), {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ action }),
    })
    const json = await res.json()
    if (!res.ok) {
      return {
        error: {
          message: errorMessage(
            json,
            action === 'advance' ? 'Failed to advance tracking' : 'Failed to cancel order'
          ),
        },
      }
    }
    const tracking = extractTracking(json)
    if (!tracking) return { error: { message: 'Tracking is not available for this order yet' } }
    return { data: tracking }
  } catch {
    return {
      error: {
        message: action === 'advance' ? 'Failed to advance tracking' : 'Failed to cancel order',
      },
    }
  }
}

/** Demo control: move the order to the next tracking status. */
export function advanceOrderTracking(orderId: string): Promise<ApiResult<OrderTracking>> {
  return postTrackingAction(orderId, 'advance')
}

/** Cancel the order (tracking status becomes `cancelled`). */
export function cancelOrder(orderId: string): Promise<ApiResult<OrderTracking>> {
  return postTrackingAction(orderId, 'cancel')
}
