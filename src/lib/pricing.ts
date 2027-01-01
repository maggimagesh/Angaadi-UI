/**
 * Shared pricing rules — the single source of truth for every money figure
 * the UI shows. The API implements the identical rules, so a locally
 * computed summary and a server summary agree to the paise.
 *
 * Prices are GST-inclusive: the 18% GST is already inside the item price,
 * so `taxIncluded` is reported for information and is never added on top
 * of the subtotal.
 */

export type SlotId = 'standard' | 'evening' | 'priority'

/** Extra fee for a delivery slot, on top of the base delivery fee. */
export const SLOT_FEES: Record<SlotId, number> = {
  standard: 0,
  evening: 40,
  priority: 120,
}

export const SLOT_IDS = Object.keys(SLOT_FEES) as SlotId[]

/** Subtotal (INR) at or above which base delivery is free. */
export const FREE_DELIVERY_THRESHOLD = 499

/** Base delivery fee (INR) below the free-delivery threshold. */
export const DELIVERY_BASE_FEE = 49

/** GST rate already included in catalogue prices. */
export const GST_RATE = 0.18

export type PricingItem = {
  price: number
  oldPrice?: number | null
  qty: number
  freeDelivery?: boolean
}

export type PricingSummary = {
  /** Sum of line totals (GST-inclusive). */
  subtotal: number
  /** Sum of MRP discounts against `oldPrice`. */
  youSave: number
  /** subtotal + youSave — what the same items cost at MRP. */
  mrpTotal: number
  /** Base delivery fee before the slot fee (0 / 49). */
  deliveryBase: number
  /** Fee for the chosen delivery slot (0 / 40 / 120). */
  slotFee: number
  /** deliveryBase + slotFee (0 for an empty cart). */
  deliveryFee: number
  /** GST already included in the subtotal — informational, not added. */
  taxIncluded: number
  /** subtotal + deliveryFee. GST is not added again. */
  total: number
  /** How much more must be added for free base delivery (0 when free). */
  amountToFreeDelivery: number
  /** True when the base delivery fee is waived. */
  isFreeDelivery: boolean
  itemCount: number
}

/** Round half-up to 2 decimal places (paise). */
export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0
  // toFixed(9) first so binary float noise (2.675 * 100 = 267.4999…)
  // does not round a true half down.
  const scaled = Number((value * 100).toFixed(9))
  return Math.round(scaled) / 100
}

export function lineTotal(item: PricingItem): number {
  return round2(item.price * item.qty)
}

export function lineYouSave(item: PricingItem): number {
  const old = item.oldPrice ?? item.price
  return round2(Math.max(0, old - item.price) * item.qty)
}

export function slotFeeFor(slotId?: string | null): number {
  if (!slotId) return 0
  return SLOT_FEES[slotId as SlotId] ?? 0
}

export function calculateSummary(items: PricingItem[], slotId?: string | null): PricingSummary {
  const active = items.filter((item) => item.qty > 0)
  const itemCount = active.reduce((sum, item) => sum + item.qty, 0)

  if (active.length === 0) {
    return {
      subtotal: 0,
      youSave: 0,
      mrpTotal: 0,
      deliveryBase: 0,
      slotFee: 0,
      deliveryFee: 0,
      taxIncluded: 0,
      total: 0,
      amountToFreeDelivery: 0,
      isFreeDelivery: false,
      itemCount: 0,
    }
  }

  const subtotal = round2(active.reduce((sum, item) => sum + lineTotal(item), 0))
  const youSave = round2(active.reduce((sum, item) => sum + lineYouSave(item), 0))
  const mrpTotal = round2(subtotal + youSave)

  const allFreeDelivery = active.every((item) => item.freeDelivery)
  const deliveryBase =
    subtotal >= FREE_DELIVERY_THRESHOLD || allFreeDelivery ? 0 : DELIVERY_BASE_FEE
  const slotFee = slotFeeFor(slotId)
  const deliveryFee = round2(deliveryBase + slotFee)

  const taxIncluded = round2(subtotal - subtotal / (1 + GST_RATE))
  const total = round2(subtotal + deliveryFee)
  const amountToFreeDelivery =
    deliveryBase === 0 ? 0 : round2(Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal))

  return {
    subtotal,
    youSave,
    mrpTotal,
    deliveryBase,
    slotFee,
    deliveryFee,
    taxIncluded,
    total,
    amountToFreeDelivery,
    isFreeDelivery: deliveryBase === 0,
    itemCount,
  }
}

/**
 * INR for summary figures: whole rupees stay whole (₹499), paise show
 * when present (₹499.50) so a displayed total always reconciles.
 */
export function formatMoney(value: number): string {
  const rounded = round2(value)
  const hasPaise = Math.round(Math.abs(rounded) * 100) % 100 !== 0
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: hasPaise ? 2 : 0,
      maximumFractionDigits: hasPaise ? 2 : 0,
    }).format(rounded)
  } catch {
    return `₹${rounded.toLocaleString('en-IN', {
      minimumFractionDigits: hasPaise ? 2 : 0,
      maximumFractionDigits: 2,
    })}`
  }
}
