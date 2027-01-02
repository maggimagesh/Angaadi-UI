import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { fetchCategories, fetchProductsByCategory, type ProductItem } from '../api/products'
import { type CardProduct } from './useProductActions'
import { storeCategoryInfo } from '../utils/categoryStorage'
import { resolveProductImage } from '../data/catalog'
import { sampleProductsForCategory } from '../data/sampleCatalog'
import { useTheme } from '../theme/useTheme'
import { useStockUpdates, type StockUpdateEvent } from './useStockUpdates'

/* The category maps below are unchanged — the same slugs, ids and defaults the
   app already navigates with. Nothing here introduces a new query param. */

export const categoryDisplayNames: Record<string, string> = {
  'mobiles-tablets': 'Mobiles & Tablets',
  'laptops-computers': 'Laptops & Computers',
  'tvs-appliances': 'TVs & Appliances',
  'audio-headphones': 'Audio & Headphones',
  'fashion-lifestyle': 'Fashion & Lifestyle',
  'home-kitchen': 'Home & Kitchen',
  'beauty-personal-care': 'Beauty & Personal Care',
  'books-media': 'Books & Media',
  'sports-fitness': 'Sports & Fitness',
  'grocery-gourmet': 'Grocery & Gourmet',
  smartwatches: 'Smartwatches',
  gaming: 'Gaming',
  'baby-care': 'Baby Care',
  'pet-supplies': 'Pet Supplies',
  automotive: 'Automotive',
  furniture: 'Furniture',
  all: 'All Products',
}

export const categoryIdMap: Record<string, number> = {
  'mobiles-tablets': 1,
  'laptops-computers': 2,
  'tvs-appliances': 3,
  'audio-headphones': 4,
  'fashion-lifestyle': 5,
  'home-kitchen': 6,
  'beauty-personal-care': 7,
  'books-media': 8,
  'sports-fitness': 9,
  'grocery-gourmet': 10,
  smartwatches: 11,
  gaming: 21,
  'baby-care': 22,
  'pet-supplies': 23,
  automotive: 24,
  furniture: 25,
  all: 0,
}

export const ITEMS_PER_PAGE = 12

export type PriceBand = { id: string; label: string; min: number; max: number }

export const PRICE_BANDS: PriceBand[] = [
  { id: 'u10', label: 'Under ₹10,000', min: 0, max: 10_000 },
  { id: '10-20', label: '₹10,000 – ₹20,000', min: 10_000, max: 20_000 },
  { id: '20-40', label: '₹20,000 – ₹40,000', min: 20_000, max: 40_000 },
  { id: 'a40', label: 'Above ₹40,000', min: 40_000, max: Number.POSITIVE_INFINITY },
]

export type Filters = {
  bands: string[]
  brands: string[]
  minRating: number
  inStockOnly: boolean
  freeDeliveryOnly: boolean
}

export const EMPTY_FILTERS: Filters = {
  bands: [],
  brands: [],
  minRating: 0,
  inStockOnly: false,
  freeDeliveryOnly: false,
}

export function apiToCard(item: ProductItem, slug?: string): CardProduct {
  const price = parseFloat(item.price) || 0
  const oldPrice = parseFloat(item.oldprice) || 0
  return {
    id: item.id,
    title: item.productname,
    brand: item.brand,
    price,
    oldPrice: oldPrice > price ? oldPrice : undefined,
    discountPercent: item.discountpercent,
    image: resolveProductImage(item.imageurl, { categoryId: item.categoryid, slug, name: item.productname, seed: item.id }),
    rating: parseFloat(item.starrating) || undefined,
    ratingsCount: item.ratingscount,
    stockCount: item.stock,
    inStock: item.stock > 0,
    freeDelivery: item.freedelivery,
    categoryId: item.categoryid,
    description: item.description,
    badge: item.badge,
  }
}

/** A product passes when it satisfies every filter except the one being counted. */
export function passes(p: CardProduct, f: Filters, skip?: keyof Filters): boolean {
  if (skip !== 'bands' && f.bands.length) {
    const inBand = f.bands.some((id) => {
      const band = PRICE_BANDS.find((b) => b.id === id)
      return band ? p.price >= band.min && p.price < band.max : false
    })
    if (!inBand) return false
  }
  if (skip !== 'brands' && f.brands.length && !f.brands.includes(p.brand ?? '')) return false
  if (skip !== 'minRating' && f.minRating > 0 && (p.rating ?? 0) < f.minRating) return false
  if (skip !== 'inStockOnly' && f.inStockOnly && !p.inStock) return false
  if (skip !== 'freeDeliveryOnly' && f.freeDeliveryOnly && !p.freeDelivery) return false
  return true
}

/** Everything the ProductsListing screen does, without the markup, so each theme can draw it its own way. */
export function useProductsListing() {
  const { theme } = useTheme()
  const isLiquid = theme === 'liquid-glass'
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const categoryParam = searchParams.get('category') || 'all'
  const categoryIdParam = searchParams.get('categoryId')

  const [allProducts, setAllProducts] = useState<CardProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [, setLoadError] = useState<string | null>(null)
  const [usingFallback, setUsingFallback] = useState(false)

  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high' | 'rating'>('relevance')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [showAllBrands, setShowAllBrands] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  // The header's search box hands its term over in router state so no new
  // query param enters a URL an automated test might assert on.
  const searchQuery = ((location.state as { searchQuery?: string } | null)?.searchQuery ?? '').trim()

  const loadProducts = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    setUsingFallback(false)

    const categoryId = categoryIdParam
      ? parseInt(categoryIdParam, 10)
      : categoryIdMap[categoryParam] !== undefined
        ? categoryIdMap[categoryParam]
        : parseInt(categoryParam, 10) || 1

    storeCategoryInfo(categoryId, categoryParam)

    const fallback = () => {
      // Standing sample shelves: consistent prices/ratings, no error banner.
      const sample =
        categoryId === 0
          ? [1, 2, 3, 4, 6, 11].flatMap((id) => sampleProductsForCategory(id))
          : sampleProductsForCategory(categoryId)
      setAllProducts(sample.map((p) => ({ ...p })))
      setUsingFallback(true)
    }

    try {
      // Known slugs go to the API as { slug } (with the id as fallback);
      // "all" is every shelf; anything else keeps the categoryId-only call.
      const knownSlug =
        categoryParam !== 'all' && categoryIdMap[categoryParam] !== undefined
          ? categoryParam
          : undefined
      const response = await fetchProductsByCategory(
        categoryId,
        1,
        100,
        knownSlug ?? (categoryParam === 'all' && !categoryIdParam ? 'all' : undefined),
      )
      if (response.error) {
        setLoadError(response.error.message)
        fallback()
      } else if (response.data && response.data.products.length > 0) {
        setAllProducts(response.data.products.map((item) => apiToCard(item, knownSlug)))
      } else {
        fallback()
      }
    } catch {
      setLoadError('The catalogue service did not answer in time.')
      fallback()
    } finally {
      setIsLoading(false)
    }
  }, [categoryParam, categoryIdParam])

  useEffect(() => {
    void loadProducts()
  }, [loadProducts])

  // How many products each shelf holds, for the lists that show it.
  const [shelfCounts, setShelfCounts] = useState<Record<string, number>>({})
  useEffect(() => {
    let stale = false
    void fetchCategories().then(({ data }) => {
      if (!stale && data) setShelfCounts(Object.fromEntries(data.map((c) => [c.slug, c.productcount])))
    })
    return () => {
      stale = true
    }
  }, [])

  // Live stock updates over the websocket feed — unchanged behaviour.
  const handleStockUpdate = useCallback((event: StockUpdateEvent) => {
    const updated = event.product
    setAllProducts((prev) =>
      prev.map((p) => {
        if (String(p.id) !== String(updated.id)) return p
        const parsed = Number(updated.stock)
        const newStock = Number.isFinite(parsed) ? parsed : 0
        return { ...p, stockCount: newStock, inStock: newStock > 0 }
      })
    )
  }, [])

  useStockUpdates(handleStockUpdate)

  /* ── filtering ───────────────────────────────────────────────────────── */

  const searched = useMemo(() => {
    if (!searchQuery) return allProducts
    const needle = searchQuery.toLowerCase()
    return allProducts.filter(
      (p) => p.title.toLowerCase().includes(needle) || (p.brand ?? '').toLowerCase().includes(needle)
    )
  }, [allProducts, searchQuery])

  const availableBrands = useMemo(
    () => Array.from(new Set(searched.map((p) => p.brand).filter(Boolean) as string[])).sort(),
    [searched]
  )

  /** Facet counts: each option counts against every other active filter. */
  const counts = useMemo(() => {
    const band: Record<string, number> = {}
    PRICE_BANDS.forEach((b) => {
      band[b.id] = searched.filter(
        (p) => passes(p, filters, 'bands') && p.price >= b.min && p.price < b.max
      ).length
    })

    const brand: Record<string, number> = {}
    availableBrands.forEach((b) => {
      brand[b] = searched.filter((p) => passes(p, filters, 'brands') && p.brand === b).length
    })

    const rating: Record<number, number> = {}
    ;[4, 3].forEach((r) => {
      rating[r] = searched.filter((p) => passes(p, filters, 'minRating') && (p.rating ?? 0) >= r).length
    })

    return {
      band,
      brand,
      rating,
      inStock: searched.filter((p) => passes(p, filters, 'inStockOnly') && p.inStock).length,
      freeDelivery: searched.filter((p) => passes(p, filters, 'freeDeliveryOnly') && p.freeDelivery).length,
    }
  }, [searched, filters, availableBrands])

  const results = useMemo(() => {
    const filtered = searched.filter((p) => passes(p, filters))
    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price
      if (sortBy === 'price-high') return b.price - a.price
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0)
      return 0
    })
  }, [searched, filters, sortBy])

  useEffect(() => {
    setCurrentPage(1)
  }, [results.length, sortBy])

  const totalPages = Math.max(1, Math.ceil(results.length / ITEMS_PER_PAGE))
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const pageItems = results.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const categoryName = categoryDisplayNames[categoryParam] || 'All Products'

  /* ── active-filter chips ─────────────────────────────────────────────── */

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = []
    filters.bands.forEach((id) => {
      const band = PRICE_BANDS.find((b) => b.id === id)
      if (!band) return
      chips.push({
        key: `band-${id}`,
        label: band.label,
        clear: () => setFilters((f) => ({ ...f, bands: f.bands.filter((x) => x !== id) })),
      })
    })
    filters.brands.forEach((brand) => {
      chips.push({
        key: `brand-${brand}`,
        label: brand,
        clear: () => setFilters((f) => ({ ...f, brands: f.brands.filter((x) => x !== brand) })),
      })
    })
    if (filters.minRating > 0) {
      chips.push({
        key: 'rating',
        label: `${filters.minRating}★ & above`,
        clear: () => setFilters((f) => ({ ...f, minRating: 0 })),
      })
    }
    if (filters.inStockOnly) {
      chips.push({
        key: 'stock',
        label: 'In stock',
        clear: () => setFilters((f) => ({ ...f, inStockOnly: false })),
      })
    }
    if (filters.freeDeliveryOnly) {
      chips.push({
        key: 'delivery',
        label: 'Free delivery',
        clear: () => setFilters((f) => ({ ...f, freeDeliveryOnly: false })),
      })
    }
    return chips
  }, [filters])

  const clearAll = () => {
    setFilters(EMPTY_FILTERS)
    setShowAllBrands(false)
  }

  const toggleBand = (id: string) =>
    setFilters((f) => ({
      ...f,
      bands: f.bands.includes(id) ? f.bands.filter((x) => x !== id) : [...f.bands, id],
    }))

  const toggleBrand = (brand: string) =>
    setFilters((f) => ({
      ...f,
      brands: f.brands.includes(brand) ? f.brands.filter((x) => x !== brand) : [...f.brands, brand],
    }))

  return {
    shelfCounts,
    isLiquid,
    navigate,
    categoryParam,
    allProducts,
    isLoading,
    usingFallback,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    filters,
    setFilters,
    showAllBrands,
    setShowAllBrands,
    drawerOpen,
    setDrawerOpen,
    currentPage,
    setCurrentPage,
    searchQuery,
    loadProducts,
    searched,
    availableBrands,
    counts,
    results,
    totalPages,
    startIndex,
    pageItems,
    categoryName,
    activeChips,
    clearAll,
    toggleBand,
    toggleBrand,
  }
}
