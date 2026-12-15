import { useEffect, useState, useCallback } from 'react'
import { FixtureProductCard, repeatProducts } from '../components/FixtureProductCard'
import '../styles/infinite-scroll.css'

const BATCH_SIZE = 12

export default function IframeContentPage() {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE)
  const [loading, setLoading] = useState(false)

  const loadMore = useCallback(() => {
    if (loading) return
    setLoading(true)
    setTimeout(() => {
      setVisibleCount(prev => prev + BATCH_SIZE)
      setLoading(false)
    }, 400)
  }, [loading])

  useEffect(() => {
    // Hide scrollbar and adjust margin for iframe body so it perfectly fits its content
    document.body.style.overflow = 'hidden'
    document.body.style.margin = '0'
    const globalHeader = document.querySelector('header')
    if (globalHeader) globalHeader.style.display = 'none'
    
    // Listen for resize to notify parent of height
    const observer = new ResizeObserver(() => {
      window.parent.postMessage(
        { type: 'IFRAME_RESIZE', height: document.documentElement.scrollHeight },
        window.location.origin,
      )
    })
    observer.observe(document.body)

    // Listen for LOAD_MORE from parent's scroll observer
    const handleMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return
      if (e.data === 'LOAD_MORE') loadMore()
    }
    window.addEventListener('message', handleMessage)

    return () => {
      observer.disconnect()
      window.removeEventListener('message', handleMessage)
      document.body.style.overflow = ''
      document.body.style.margin = ''
      if (globalHeader) globalHeader.style.display = ''
    }
  }, [loadMore])

  return (
    <main className="app-main iframe-page" style={{ minHeight: '100vh', paddingBottom: '0' }}>
      <div className="iframe-page-header">
        <h1>Iframe — Infinite Scroll</h1>
        <p>The <strong>entire page</strong> (including this header) is rendered inside an <code>&lt;iframe&gt;</code>.</p>
        <div style={{ marginTop: '1rem' }}>
          <span className="is-badge" style={{ marginTop: 0 }}>
            {visibleCount} products loaded inside iframe
          </span>
        </div>
      </div>

      <div style={{ padding: '2rem 1.5rem 3rem', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <div className="is-product-grid">
          {repeatProducts(visibleCount).map(({ product, key }) => (
            <FixtureProductCard key={key} product={product} index={key} showDelivery={false} />
          ))}
        </div>

        <div className="is-sentinel" style={{ minHeight: '80px', marginTop: '2rem' }}>
          {loading && (
            <>
              <div className="is-spinner" />
              <span>Loading more products in iframe…</span>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
