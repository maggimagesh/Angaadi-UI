import { useEffect, useRef } from 'react'
import { products } from '../data/products'
import '../styles/infinite-scroll.css'
import { fixtureCardHTML } from '../components/FixtureProductCard'
import { SHADOW_CARD_CSS } from '../styles/shadowCards'

const BATCH_SIZE = 12

/**
 * CSS injected into the shadow root — same visual tokens as infinite-scroll.css
 */
const shadowCSS = `
  .shadow-scroll-wrap { max-height: 80vh; overflow-y: auto; }
${SHADOW_CARD_CSS}`

export default function ShadowDomPage() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    // Attach shadow root (only once)
    let shadow: ShadowRoot
    try {
      shadow = host.attachShadow({ mode: 'open' })
    } catch {
      // already attached (StrictMode double-mount) — use existing
      shadow = host.shadowRoot!
      if (!shadow) return
      shadow.innerHTML = ''
    }

    // inject style
    const style = document.createElement('style')
    style.textContent = shadowCSS
    shadow.appendChild(style)

    // scrollable wrapper
    const scrollWrap = document.createElement('div')
    scrollWrap.className = 'shadow-scroll-wrap'
    shadow.appendChild(scrollWrap)

    // badge
    const badge = document.createElement('span')
    badge.className = 'shadow-badge'
    badge.textContent = '0 products loaded'
    scrollWrap.appendChild(badge)

    // grid
    const grid = document.createElement('div')
    grid.className = 'is-product-grid'
    scrollWrap.appendChild(grid)

    // sentinel
    const sentinel = document.createElement('div')
    sentinel.className = 'is-sentinel'
    scrollWrap.appendChild(sentinel)

    let count = 0
    let loading = false

    function renderBatch() {
      loading = true
      sentinel.innerHTML = '<div class="is-spinner"></div><span>Loading more products…</span>'
      setTimeout(() => {
        const fragment = document.createDocumentFragment()
        for (let i = 0; i < BATCH_SIZE; i++) {
          const idx = count + i
          const product = products[idx % products.length]
          const wrapper = document.createElement('div')
          wrapper.innerHTML = fixtureCardHTML(product, idx)
          fragment.appendChild(wrapper.firstElementChild!)
        }
        grid.appendChild(fragment)
        count += BATCH_SIZE
        badge.textContent = `${count} products loaded`
        sentinel.innerHTML = ''
        loading = false
      }, 400)
    }

    // initial batch
    renderBatch()

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading) renderBatch()
      },
      { root: scrollWrap, rootMargin: '300px' }
    )
    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [])

  return (
    <main className="app-main shadow-dom-page">
      <div className="shadow-dom-header">
        <h1>Shadow DOM — Infinite Scroll</h1>
        <p>Product cards are rendered inside an encapsulated Shadow DOM</p>
      </div>
      <div className="shadow-dom-container">
        <div className="shadow-host" ref={hostRef} />
      </div>
    </main>
  )
}
