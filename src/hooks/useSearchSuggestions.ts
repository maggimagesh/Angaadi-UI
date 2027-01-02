import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchProductsByCategory, type ProductItem } from '../api/products'
import { DEPARTMENTS } from '../data/catalog'
import { sampleProductDetail, sampleProductsForCategory } from '../data/sampleCatalog'

/**
 * Live suggestions for `#search-suggestions`.
 *
 * There is no text-search endpoint, so this uses the call the app already
 * makes — POST /products/by-category — and matches client-side, exactly as the
 * listing page's own search box does. The catalogue for a department is
 * fetched once and cached for the session, so typing filters a local list
 * instead of hammering the API on every keystroke.
 */

const DEBOUNCE_MS = 250

const MAX_PRODUCT_ROWS = 6

const RECENT_KEY = 'angaadi.search.recent'

const MAX_RECENT = 5

export const TRENDING = ['monsoon deals', 'tablets under 15k', 'soundbar 2.1', '55 inch qled']

/** Department ids the "All" scope searches across. */
const ALL_SCOPE_IDS = DEPARTMENTS.map((d) => d.id)

/** The header's category `<select>` values, mapped onto real category ids. */
const SCOPE_TO_IDS: Record<string, number[]> = {
  all: ALL_SCOPE_IDS,
  phones: [1],
  laptops: [2],
  audio: [4],
  accessories: [4, 6],
}

type Row = {
  product: ProductItem
  departmentName: string
  departmentId: number
}

/** Session cache: category id → its product list. */
const catalogueCache = new Map<number, ProductItem[]>()

async function loadCategory(id: number): Promise<ProductItem[]> {
  const cached = catalogueCache.get(id)
  if (cached) return cached
  const res = await fetchProductsByCategory(id, 1, 100)
  const products = res.data?.products ?? []
  // No answer, or an empty one: suggest what the listing will show, and ask again next time.
  if (!products.length) return sampleProductsForCategory(id).map((p) => sampleProductDetail(p.id, id))
  catalogueCache.set(id, products)
  return products
}

export function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    return raw ? (JSON.parse(raw) as string[]).slice(0, MAX_RECENT) : []
  } catch {
    return []
  }
}

export function pushRecentSearch(term: string) {
  const clean = term.trim()
  if (!clean) return
  try {
    const next = [clean, ...readRecentSearches().filter((t) => t !== clean)].slice(0, MAX_RECENT)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
}

export type SuggestionsHandle = {
  /** Number of focusable options, for the input's aria wiring. */
  optionCount: number
  activeId: string | undefined
  move: (delta: number) => void
  commit: () => boolean
  reset: () => void
}

export type Props = {
  query: string
  scope: string
  open: boolean
  onPickProduct: (product: ProductItem, departmentId: number) => void
  onPickTerm: (term: string, categoryId?: number) => void
  onSeeAll: () => void
  /** Lets the input drive keyboard navigation without owning the list state. */
  registerHandle: (handle: SuggestionsHandle) => void
}

/** Everything the SearchSuggestions screen does, without the markup, so each theme can draw it its own way. */
export function useSearchSuggestions({
  query,
  scope,
  open,
  onPickProduct,
  onPickTerm,
  registerHandle,
}: Omit<Props, 'onSeeAll'>) {
  const [rows, setRows] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [byDepartment, setByDepartment] = useState<{ id: number; name: string; count: number }[]>([])
  const [active, setActive] = useState(-1)
  const [recent, setRecent] = useState<string[]>([])

  // Each keystroke supersedes the last. The API helpers take no AbortSignal, so
  // the request itself cannot be cancelled at the transport — instead the
  // controller marks the older run stale and its result is discarded.
  const runRef = useRef<AbortController | null>(null)

  const trimmed = query.trim()
  const isEmptyQuery = trimmed.length === 0

  useEffect(() => {
    if (open && isEmptyQuery) setRecent(readRecentSearches())
  }, [open, isEmptyQuery])

  useEffect(() => {
    setActive(-1)
  }, [trimmed, scope])

  useEffect(() => {
    if (!open || isEmptyQuery) {
      setRows([])
      setTotal(0)
      setByDepartment([])
      return
    }

    runRef.current?.abort()
    const run = new AbortController()
    runRef.current = run

    const timer = window.setTimeout(async () => {
      const ids = SCOPE_TO_IDS[scope] ?? ALL_SCOPE_IDS
      try {
        const lists = await Promise.all(ids.map((id) => loadCategory(id).then((p) => ({ id, p }))))
        if (run.signal.aborted) return

        const needle = trimmed.toLowerCase()
        const matched: Row[] = []
        const counts: { id: number; name: string; count: number }[] = []

        for (const { id, p } of lists) {
          const department = DEPARTMENTS.find((d) => d.id === id)
          const hits = p.filter(
            (item) =>
              item.productname?.toLowerCase().includes(needle) || item.brand?.toLowerCase().includes(needle),
          )
          if (hits.length) {
            counts.push({ id, name: department?.name ?? `Category ${id}`, count: hits.length })
          }
          for (const hit of hits) {
            matched.push({
              product: hit,
              departmentName: department?.name ?? 'Catalogue',
              departmentId: id,
            })
          }
        }

        setTotal(matched.length)
        setRows(matched.slice(0, MAX_PRODUCT_ROWS))
        setByDepartment(counts.sort((a, b) => b.count - a.count).slice(0, 3))
      } catch {
        if (run.signal.aborted) return
        setRows([])
        setTotal(0)
        setByDepartment([])
      }
    }, DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      run.abort()
    }
  }, [open, trimmed, scope, isEmptyQuery])

  /** Flat list of everything the arrow keys can land on, in visual order. */
  const options = useMemo(() => {
    if (isEmptyQuery) {
      return [
        ...recent.map((t) => ({ kind: 'term' as const, term: t })),
        ...TRENDING.map((t) => ({ kind: 'term' as const, term: t })),
      ]
    }
    return [
      ...rows.map((r) => ({ kind: 'product' as const, row: r })),
      ...byDepartment.map((d) => ({ kind: 'category' as const, dept: d })),
    ]
  }, [isEmptyQuery, recent, rows, byDepartment])

  const optionId = (i: number) => `search-option-${i}`

  const commit = useCallback((): boolean => {
    const option = options[active]
    if (!option) return false
    if (option.kind === 'term') {
      onPickTerm(option.term)
    } else if (option.kind === 'product') {
      onPickProduct(option.row.product, option.row.departmentId)
    } else {
      onPickTerm(trimmed, option.dept.id)
    }
    return true
  }, [options, active, onPickProduct, onPickTerm, trimmed])

  useEffect(() => {
    registerHandle({
      optionCount: options.length,
      activeId: active >= 0 ? optionId(active) : undefined,
      move: (delta) => {
        setActive((current) => {
          if (!options.length) return -1
          const next = current + delta
          if (next < 0) return options.length - 1
          if (next >= options.length) return 0
          return next
        })
      },
      commit,
      reset: () => setActive(-1),
    })
  }, [registerHandle, options.length, active, commit])

  return {
    rows,
    total,
    byDepartment,
    active,
    setActive,
    recent,
    trimmed,
    isEmptyQuery,
    optionId,
  }
}
