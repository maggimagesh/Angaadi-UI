import { create } from 'zustand'
import {
  addCartItem,
  getCart,
  deleteCartItem,
  setCartItemQuantity,
  type CartApiResponse,
} from '../api/cart'
import { calculateSummary, type PricingSummary } from '../lib/pricing'
import { useAuthStore } from './auth'
import { useUIStore } from './ui'

export type CartItem = {
  id: number
  name: string
  image?: string
  brand?: string
  price: number
  oldPrice?: number
  discountPercent?: number
  freeDelivery?: boolean
  qty: number
  options?: {
    storage?: string
    color?: string
  }
}

/** Pricing summary plus the legacy `tax` alias for `taxIncluded`. */
export type CartSummary = PricingSummary & { tax: number }

type CartState = {
  items: CartItem[]
  summary: CartSummary
  loading?: boolean
  error?: string | null
  addItem: (item: Omit<CartItem, 'qty'>, qty?: number) => void
  addByProductId: (productId: number, qty: number, fallback?: Partial<CartItem>) => Promise<void>
  fetchServerCart: () => Promise<void>
  removeItem: (id: number) => Promise<void>
  clear: () => void
  updateQty: (id: number, qty: number) => Promise<void>
  totalItems: () => number
  subtotal: () => number
  totalSavings: () => number
}

const STORAGE_KEY = 'demo.cart.v1'

const readFromStorage = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

const writeToStorage = (items: CartItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* ignore */
  }
}

/** Summary from the items themselves, using the shared pricing rules. */
export function summaryFromItems(items: CartItem[], slotId?: string | null): CartSummary {
  const summary = calculateSummary(
    items.map((item) => ({
      price: item.price,
      oldPrice: item.oldPrice,
      qty: item.qty,
      freeDelivery: item.freeDelivery,
    })),
    slotId
  )
  return { ...summary, tax: summary.taxIncluded }
}

const initialItems = typeof window !== 'undefined' ? readFromStorage() : []

// Only the latest quantity update may apply its server response, so rapid
// stepper clicks cannot be overwritten by an earlier, slower request.
let qtyUpdateSeq = 0

export const useCartStore = create<CartState>((set, get) => ({
  items: initialItems,
  summary: summaryFromItems(initialItems),
  addItem: (item, qty = 1) => {
    const { items } = get()
    const existing = items.find(i => i.id === item.id)
    let next: CartItem[]
    if (existing) {
      next = items.map(i => i.id === item.id ? { ...i, qty: i.qty + qty } : i)
    } else {
      next = [...items, { ...item, qty }]
    }
    writeToStorage(next)
    set({ items: next, summary: summaryFromItems(next) })
  },
  addByProductId: async (productId, qty, fallback) => {
    // Check if user is authenticated
    const { isAuthenticated } = useAuthStore.getState()
    const { openSignInModal } = useUIStore.getState()

    if (!isAuthenticated) {
      // The basket works for guests: keep it on this device and let the
      // badge/cart reflect it immediately. Sign-in is asked at checkout,
      // not at the shelf.
      void openSignInModal
      get().addItem({
        id: productId,
        name: fallback?.name || 'Product',
        price: fallback?.price || 0,
        image: fallback?.image,
        brand: fallback?.brand,
        oldPrice: fallback?.oldPrice,
        discountPercent: fallback?.discountPercent,
        freeDelivery: fallback?.freeDelivery,
      }, qty)
      return
    }

    set({ loading: true, error: null })
    const fallbackMeta = fallback ? {
      name: fallback.name,
      brand: fallback.brand,
      imageurl: fallback.image,
      freedelivery: fallback.freeDelivery,
      price: String(fallback.price ?? 0),
      oldprice: String(fallback.oldPrice ?? fallback.price ?? 0),
      discountpercent: fallback.discountPercent,
    } : undefined
    const res = await addCartItem({ productId, quantity: qty, fallback: fallbackMeta })
    if (res.error || !res.data) {
      // fallback to local add
      get().addItem({
        id: productId,
        name: fallback?.name || 'Product',
        price: fallback?.price || 0,
        image: fallback?.image,
        brand: fallback?.brand,
        oldPrice: fallback?.oldPrice,
        discountPercent: fallback?.discountPercent,
        freeDelivery: fallback?.freeDelivery,
      }, qty)
      set({ loading: false, error: res.error?.message || null })
      return
    }
    const mapped = mapApiToItems(res.data)
    writeToStorage(mapped.items)
    set({ items: mapped.items, summary: mapped.summary, loading: false, error: null })
  },
  fetchServerCart: async () => {
    set({ loading: true, error: null })
    const res = await getCart()
    if (res.error || !res.data) {
      // Keep the local items, but make sure their summary is current.
      set({ loading: false, error: res.error?.message || null, summary: summaryFromItems(get().items) })
      return
    }
    const mapped = mapApiToItems(res.data)
    // An empty server/mock cart must not wipe a guest basket kept locally.
    if (mapped.items.length === 0 && get().items.length > 0) {
      set({ loading: false, error: null, summary: summaryFromItems(get().items) })
      return
    }
    writeToStorage(mapped.items)
    set({ items: mapped.items, summary: mapped.summary, loading: false, error: null })
  },
  removeItem: async (id) => {
    set({ loading: true, error: null })
    const res = await deleteCartItem(id)
    if (res.error || !res.data) {
      // Fallback to local removal
      const next = get().items.filter(i => i.id !== id)
      writeToStorage(next)
      set({ items: next, summary: summaryFromItems(next), loading: false, error: res.error?.message || null })
      return
    }
    const mapped = mapApiToItems(res.data)
    const localNext = get().items.filter((i) => i.id !== id)
    // If the server/mock does not know the other local items, keep them.
    const next =
      mapped.items.length >= localNext.length ? mapped.items : localNext
    writeToStorage(next)
    set({ items: next, summary: summaryFromItems(next), loading: false, error: null })
  },
  clear: () => {
    writeToStorage([])
    set({ items: [], summary: summaryFromItems([]) })
  },
  updateQty: async (id, qty) => {
    const nextQty = Math.max(1, qty)
    const next = get().items.map(i => i.id === id ? { ...i, qty: nextQty } : i)
    writeToStorage(next)
    set({ items: next, summary: summaryFromItems(next) })

    const seq = ++qtyUpdateSeq
    const res = await setCartItemQuantity(id, nextQty)
    if (seq !== qtyUpdateSeq) return
    if (res.error || !res.data) {
      // Local fallback already applied above; just surface the error.
      set({ error: res.error?.message || null })
      return
    }
    const mapped = mapApiToItems(res.data)
    // The mock/server cart may not know this item (e.g. it was only ever
    // added locally); keep the local cart rather than dropping the item.
    if (!mapped.items.some(i => i.id === id)) return
    if (mapped.items.length < get().items.length) return
    writeToStorage(mapped.items)
    set({ items: mapped.items, summary: mapped.summary, error: null })
  },
  totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
  subtotal: () => summaryFromItems(get().items).subtotal,
  totalSavings: () => summaryFromItems(get().items).youSave,
}))

function mapApiToItems(api: CartApiResponse): { items: CartItem[]; summary: CartSummary } {
  const items: CartItem[] = api.items.map(it => ({
    id: it.productId,
    name: it.product?.name || 'Product',
    brand: it.product?.brand,
    image: it.product?.imageurl,
    price: Number(it.product?.price || 0),
    oldPrice: it.product?.oldprice ? Number(it.product.oldprice) : undefined,
    discountPercent: it.product?.discountpercent,
    freeDelivery: it.product?.freedelivery ?? false,
    qty: it.quantity,
  }))

  // Trust the server summary only when it agrees with the shared pricing
  // rules applied to its own items; an absent or stale summary (old API,
  // zeroed mock) is recomputed locally.
  const local = summaryFromItems(items)
  const server = api.summary
  const serverAgrees =
    !!server &&
    Math.abs((server.subtotal ?? NaN) - local.subtotal) <= 0.01 &&
    Math.abs((server.total ?? NaN) - local.total) <= 0.01 &&
    Math.abs((server.deliveryFee ?? NaN) - local.deliveryFee) <= 0.01
  if (!serverAgrees) return { items, summary: local }

  const taxIncluded = server.taxIncluded ?? server.tax ?? local.taxIncluded
  return {
    items,
    summary: {
      ...local,
      subtotal: server.subtotal,
      youSave: server.youSave ?? local.youSave,
      mrpTotal: server.mrpTotal ?? local.mrpTotal,
      deliveryBase: server.deliveryBase ?? local.deliveryBase,
      slotFee: server.slotFee ?? local.slotFee,
      deliveryFee: server.deliveryFee,
      taxIncluded,
      tax: taxIncluded,
      total: server.total,
      amountToFreeDelivery: server.amountToFreeDelivery ?? local.amountToFreeDelivery,
    },
  }
}
