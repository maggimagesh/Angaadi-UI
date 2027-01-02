import { useMemo } from 'react'
import { useCompareStore, COMPARE_LIMIT } from '../store/compare'
import { useCartStore } from '../store/cart'
import { useUIStore } from '../store/ui'
import { formatINR } from '../utils/currency'

/** Everything the ComparePage screen does, without the markup, so each theme can draw it its own way. */
export function useCompareTable() {
  const items = useCompareStore((s) => s.items)
  const remove = useCompareStore((s) => s.remove)
  const clear = useCompareStore((s) => s.clear)
  const addByProductId = useCartStore((s) => s.addByProductId)
  const openSuccess = useUIStore((s) => s.openSuccess)

  /**
   * The spec rows are the union of every product's spec keys, plus price and
   * rating, so a product missing a spec shows a gap rather than shifting the
   * column. A row is "differing" when its values are not all identical — those
   * are the ones worth looking at, so they get the emphasis.
   */
  const rows = useMemo(() => {
    const keys = new Set<string>()
    items.forEach((item) => Object.keys(item.specs).forEach((k) => keys.add(k)))

    const specRows = Array.from(keys).map((key) => {
      const values = items.map((item) => item.specs[key] ?? '—')
      const differs = new Set(values).size > 1
      return { key, values, differs }
    })

    const priceRow = {
      key: 'Price',
      values: items.map((i) => formatINR(i.price)),
      differs: new Set(items.map((i) => i.price)).size > 1,
    }

    const ratingRow = {
      key: 'Rating',
      values: items.map((i) =>
        i.rating
          ? `${i.rating.toFixed(1)} ★${i.ratingsCount ? ` · ${i.ratingsCount.toLocaleString('en-IN')}` : ''}`
          : 'Not yet rated'
      ),
      differs: new Set(items.map((i) => i.rating ?? 0)).size > 1,
    }

    return [priceRow, ...specRows, ratingRow]
  }, [items])

  const freeSlots = COMPARE_LIMIT - items.length

  return {
    items,
    remove,
    clear,
    addByProductId,
    openSuccess,
    rows,
    freeSlots,
  }
}
