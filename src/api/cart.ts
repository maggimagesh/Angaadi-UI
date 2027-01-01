import { buildApiUrl } from '../lib/api'
import { calculateSummary, lineTotal, lineYouSave } from '../lib/pricing'
import { getAuthTokenCookie } from '../utils/token'

export type CartApiProduct = {
  id: number
  name: string
  brand?: string
  imageurl?: string
  freedelivery?: boolean
  price: string
  oldprice?: string
  discountpercent?: number
  category?: string
}

export type CartApiItem = {
  itemId: string
  productId: number
  quantity: number
  product: CartApiProduct
  totals: {
    total: number
    youSave: number
  }
}

export type CartApiSummary = {
  subtotal: number
  youSave: number
  mrpTotal?: number
  deliveryBase?: number
  slotFee?: number
  deliveryFee: number
  /** GST already included in the subtotal (informational). */
  tax: number
  taxIncluded?: number
  total: number
  amountToFreeDelivery?: number
}

export type CartApiResponse = {
  items: CartApiItem[]
  summary: CartApiSummary
}

export type ApiResult<T> = { data?: T; error?: { message: string } }

const MOCK_STORAGE_KEY = 'demo.server.cart.mock'

function getAuthHeaders(): Record<string, string> {
  const token = getAuthTokenCookie()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

function readMock(): CartApiResponse | null {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartApiResponse) : null
  } catch { return null }
}

function writeMock(state: CartApiResponse) {
  try { localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(state)) } catch { /* ignore */ }
}

function toNumber(v?: string): number { const n = v ? parseFloat(v) : NaN; return isNaN(n) ? 0 : n }

function emptyCart(): CartApiResponse {
  return {
    items: [],
    summary: {
      subtotal: 0,
      youSave: 0,
      mrpTotal: 0,
      deliveryBase: 0,
      slotFee: 0,
      deliveryFee: 0,
      tax: 0,
      taxIncluded: 0,
      total: 0,
      amountToFreeDelivery: 0,
    },
  }
}

/**
 * Recompute line totals and the summary from the mock items with the
 * shared pricing rules, so the offline fallback quotes the same delivery
 * fee and GST-included total the API would.
 */
function recomputeMock(state: CartApiResponse): CartApiResponse {
  const pricingItems = state.items.map((item) => ({
    price: toNumber(item.product.price),
    oldPrice: item.product.oldprice ? toNumber(item.product.oldprice) : undefined,
    qty: item.quantity,
    freeDelivery: item.product.freedelivery ?? false,
  }))
  state.items.forEach((item, index) => {
    item.totals = {
      total: lineTotal(pricingItems[index]),
      youSave: lineYouSave(pricingItems[index]),
    }
  })
  const summary = calculateSummary(pricingItems)
  state.summary = {
    subtotal: summary.subtotal,
    youSave: summary.youSave,
    mrpTotal: summary.mrpTotal,
    deliveryBase: summary.deliveryBase,
    slotFee: summary.slotFee,
    deliveryFee: summary.deliveryFee,
    tax: summary.taxIncluded,
    taxIncluded: summary.taxIncluded,
    total: summary.total,
    amountToFreeDelivery: summary.amountToFreeDelivery,
  }
  return state
}

function mockCart(): CartApiResponse {
  return recomputeMock(readMock() || emptyCart())
}

export async function getCart(): Promise<ApiResult<CartApiResponse>> {
  try {
    const res = await fetch(buildApiUrl('/cart'), { method: 'GET', headers: getAuthHeaders() })
    const json = await res.json()
    if (!res.ok) return { error: { message: json?.message || 'Failed to fetch cart' } }
    return { data: json as CartApiResponse }
  } catch {
    // Fallback to mock
    return { data: mockCart() }
  }
}

export async function addCartItem(payload: { productId: number; quantity: number; fallback?: Partial<CartApiProduct> }): Promise<ApiResult<CartApiResponse>> {
  try {
    const res = await fetch(buildApiUrl('/cart'), {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ productId: payload.productId, quantity: payload.quantity })
    })
    const json = await res.json()
    if (!res.ok) return { error: { message: json?.message || 'Failed to add to cart' } }
    return { data: json as CartApiResponse }
  } catch {
    // Mock fallback using localStorage
    const current = mockCart()
    const existing = current.items.find(i => i.productId === payload.productId)
    const meta = payload.fallback || {}
    if (existing) {
      existing.quantity += payload.quantity
      if (meta.freedelivery !== undefined) existing.product.freedelivery = meta.freedelivery
    } else {
      const now = toNumber(String(meta.price ?? '0'))
      const old = toNumber(String(meta.oldprice ?? now))
      const item: CartApiItem = {
        itemId: String(Date.now()),
        productId: payload.productId,
        quantity: payload.quantity,
        product: {
          id: payload.productId,
          name: meta.name || 'Product',
          brand: meta.brand || 'Brand',
          imageurl: meta.imageurl,
          freedelivery: meta.freedelivery ?? false,
          price: String(now || 0),
          oldprice: String(old || 0),
          discountpercent: meta.discountpercent || (old > now && old ? Math.round(((old - now) / old) * 100) : 0),
          category: meta.category || 'general'
        },
        totals: { total: 0, youSave: 0 }
      }
      current.items.push(item)
    }
    recomputeMock(current)
    writeMock(current)
    return { data: current }
  }
}

export async function setCartItemQuantity(productId: number, quantity: number): Promise<ApiResult<CartApiResponse>> {
  try {
    const res = await fetch(buildApiUrl('/cart'), {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ productId, quantity })
    })
    const json = await res.json()
    if (!res.ok) return { error: { message: json?.message || 'Failed to update cart item' } }
    return { data: json as CartApiResponse }
  } catch {
    // Mock fallback using localStorage
    const current = mockCart()
    if (quantity <= 0) {
      current.items = current.items.filter(i => i.productId !== productId)
    } else {
      const existing = current.items.find(i => i.productId === productId)
      if (existing) existing.quantity = quantity
    }
    recomputeMock(current)
    writeMock(current)
    return { data: current }
  }
}

export async function deleteCartItem(productId: number): Promise<ApiResult<CartApiResponse>> {
  try {
    const res = await fetch(buildApiUrl('/cart'), {
      method: 'DELETE',
      headers: getAuthHeaders(),
      body: JSON.stringify({ productId })
    })
    const json = await res.json()
    if (!res.ok) return { error: { message: json?.message || 'Failed to delete cart item' } }
    return { data: json as CartApiResponse }
  } catch {
    // Mock fallback using localStorage
    const current = mockCart()
    current.items = current.items.filter(i => i.productId !== productId)
    recomputeMock(current)
    writeMock(current)
    return { data: current }
  }
}
