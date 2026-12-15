import { useEffect, useRef, useState, useCallback } from 'react'
import { FixtureProductCard, repeatProducts } from './FixtureProductCard'
import '../styles/infinite-scroll.css'

const BATCH_SIZE = 12

type Props = {
  title: string
  description: string
  loadingText: string
  /** Milliseconds to wait before each batch appears. */
  getDelay: () => number
}

/** Product grid that loads 12 more cards each time the bottom comes into view. */
export default function InfiniteProductsFixture({ title, description, loadingText, getDelay }: Props) {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE)
  const [loading, setLoading] = useState(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const loadMore = useCallback(() => {
    setLoading(true)
    setTimeout(() => {
      setVisibleCount(prev => prev + BATCH_SIZE)
      setLoading(false)
    }, getDelay())
  }, [getDelay])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading) loadMore()
      },
      { rootMargin: '200px' }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [loading, loadMore])

  return (
    <main className="app-main infinite-scroll-page">
      <div className="is-page-header">
        <div className="is-page-header-inner">
          <h1>{title}</h1>
          <p>{description}</p>
          <span className="is-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>
            {visibleCount} products loaded
          </span>
        </div>
      </div>

      <div className="is-container">
        <div className="is-product-grid">
          {repeatProducts(visibleCount).map(({ product, key }) => (
            <FixtureProductCard key={key} product={product} index={key} />
          ))}
        </div>

        <div ref={sentinelRef} className="is-sentinel">
          {loading && (
            <>
              <div className="is-spinner" />
              <span>{loadingText}</span>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
