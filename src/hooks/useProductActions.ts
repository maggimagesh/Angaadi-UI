import { useCartStore } from '../store/cart'
import { useUIStore } from '../store/ui'
import { useWishlistStore } from '../store/wishlist'
import { useCompareStore } from '../store/compare'
import { currentTheme, resolveProductImage } from '../data/catalog'
import { deliveryDate } from '../utils/delivery'

export type CardProduct = {
  id: string | number
  title: string
  brand?: string
  price: number
  oldPrice?: number
  discountPercent?: number
  image?: string
  rating?: number
  ratingsCount?: number
  /** Numeric stock count when the API gives one. */
  stockCount?: number
  inStock: boolean
  freeDelivery?: boolean
  categoryId?: number | string
  categorySlug?: string
  description?: string
  /** Four short spec strings, shown in the list-row variant. */
  specs?: string[]
  badge?: string
}

/**
 * The cart API keys on a numeric product id. Real catalogue ids are numeric;
 * the mock fixtures use string ids, so those are hashed into a high range that
 * cannot collide with a real one. This is the same derivation the listing and
 * home pages already used.
 */
export function numericProductId(id: string | number, offset = 800000): number {
  if (typeof id === 'number') return id
  if (/^\d+$/.test(id)) return parseInt(id, 10)
  return Math.abs(id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) + offset
}

export function imageFor(p: CardProduct): string {
  return resolveProductImage(p.image, {
    categoryId: p.categoryId,
    slug: p.categorySlug,
    name: p.title,
    seed: p.id,
  })
}

export function detailHref(p: CardProduct): string {
  const cat = p.categoryId ?? 1
  return `/product/${cat}/${p.id}`
}

/**
 * The delivery promise, in Amazon's own words: the free-delivery date first,
 * and the stock warning only when the count is genuinely low. Never "Hurry!".
 */
export function stockLine(p: CardProduct): { text: string; low: boolean } {
  if (!p.inStock) return { text: 'Currently unavailable', low: false }
  if (typeof p.stockCount === 'number' && p.stockCount > 0 && p.stockCount <= 10) {
    return { text: `Only ${p.stockCount} left in stock — order soon`, low: true }
  }
  return {
    text: p.freeDelivery ? `FREE delivery ${deliveryDate()}` : `Delivery by ${deliveryDate(4)}`,
    low: false,
  }
}

export function discountOf(p: CardProduct): number {
  if (typeof p.discountPercent === 'number' && p.discountPercent > 0) return p.discountPercent
  if (p.oldPrice && p.oldPrice > p.price) {
    return Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)
  }
  return 0
}

/** Shared behaviour for the wishlist / compare / add-to-cart controls. */
export function useProductActions(p: CardProduct) {
  const addByProductId = useCartStore((s) => s.addByProductId)
  const openSuccess = useUIStore((s) => s.openSuccess)
  const wishHas = useWishlistStore((s) => s.has)
  const wishToggle = useWishlistStore((s) => s.toggle)
  const wishItems = useWishlistStore((s) => s.items)
  const compareHas = useCompareStore((s) => s.has)
  const compareToggle = useCompareStore((s) => s.toggle)
  const compareItems = useCompareStore((s) => s.items)

  const pid = numericProductId(p.id)
  // Subscribing to the arrays keeps these booleans reactive; `has` alone is a
  // stable function reference and would not re-render on change.
  void wishItems
  void compareItems

  const addToCart = () => {
    void addByProductId(pid, 1, {
      name: p.title,
      brand: p.brand,
      image: imageFor(p),
      price: p.price,
      oldPrice: p.oldPrice,
      discountPercent: p.discountPercent,
      freeDelivery: p.freeDelivery,
    })
    openSuccess(currentTheme() === 'royal-noir' ? 'Added to cart' : 'Added to your basket')
  }

  const toggleWishlist = () => {
    wishToggle({
      id: pid,
      name: p.title,
      brand: p.brand,
      image: imageFor(p),
      price: p.price,
      oldPrice: p.oldPrice,
      inStock: p.inStock,
      categoryId: typeof p.categoryId === 'string' ? parseInt(p.categoryId, 10) : p.categoryId,
    })
  }

  const toggleCompare = () => {
    const ok = compareToggle({
      id: pid,
      name: p.title,
      brand: p.brand,
      image: imageFor(p),
      price: p.price,
      rating: p.rating,
      ratingsCount: p.ratingsCount,
      categoryId: typeof p.categoryId === 'string' ? parseInt(p.categoryId, 10) : p.categoryId,
      specs: (p.specs ?? []).reduce<Record<string, string>>((acc, s, i) => {
        acc[`Spec ${i + 1}`] = s
        return acc
      }, {}),
    })
    if (!ok) openSuccess('Compare holds four products. Remove one first.')
  }

  return {
    pid,
    addToCart,
    toggleWishlist,
    toggleCompare,
    wishlisted: wishHas(pid),
    comparing: compareHas(pid),
  }
}
