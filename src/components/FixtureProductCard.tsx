import { products, type Product } from '../data/products'

/**
 * Shared product card for the crawler test fixtures (infinite scroll, iframe
 * and shadow DOM pages). The discount and review count are derived from the
 * card's position so they stay the same across re-renders and page loads.
 */

export function starString(rating: number): string {
  const full = Math.floor(rating)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}

export function fixtureCardData(product: Product, key: number) {
  const discount = ((key * 7 + 3) % 20) + 5
  return {
    discount,
    originalPrice: Math.round(product.price / (1 - discount / 100)),
    reviewCount: ((key * 13 + 200) % 3000) + 200,
    stars: starString(product.rating),
  }
}

/** Repeats the product list so a page can show `count` cards. */
export function repeatProducts(count: number) {
  return Array.from({ length: count }, (_, i) => ({ product: products[i % products.length], key: i }))
}

type CardProps = {
  product: Product
  index: number
  /** Show the "Free Delivery" line. The iframe fixture leaves it out. */
  showDelivery?: boolean
}

export function FixtureProductCard({ product, index, showDelivery = true }: CardProps) {
  const { discount, originalPrice, reviewCount, stars } = fixtureCardData(product, index)
  return (
    <article className="is-product-card">
      <div className="is-card-image">
        <img src={product.image} alt={product.title} loading="lazy" />
        {discount > 10 && <span className="is-card-badge">{discount}% OFF</span>}
        <span className={`is-card-stock-badge ${product.stock === 'In Stock' ? 'in-stock' : 'out-of-stock'}`}>
          {product.stock}
        </span>
      </div>
      <div className="is-card-body">
        <p className="is-card-brand">{product.brand}</p>
        <h3 className="is-card-title">{product.title}</h3>
        <div className="is-card-rating">
          <span className="stars">{stars}</span>
          <span className="count">({reviewCount.toLocaleString('en-IN')})</span>
        </div>
        <div className="is-card-pricing">
          <span className="is-card-price">₹{product.price.toLocaleString('en-IN')}</span>
          <span className="is-card-old-price">₹{originalPrice.toLocaleString('en-IN')}</span>
        </div>
        {showDelivery && product.freeDelivery && (
          <span className="is-card-delivery">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            Free Delivery
          </span>
        )}
      </div>
    </article>
  )
}

/** The same card as an HTML string, for pages that inject it into a shadow root. */
export function fixtureCardHTML(product: Product, key: number): string {
  const { discount, originalPrice, reviewCount, stars } = fixtureCardData(product, key)
  return `
    <article class="is-product-card">
      <div class="is-card-image">
        <img src="${product.image}" alt="${product.title}" loading="lazy" />
        ${discount > 10 ? `<span class="is-card-badge">${discount}% OFF</span>` : ''}
        <span class="is-card-stock-badge ${product.stock === 'In Stock' ? 'in-stock' : 'out-of-stock'}">${product.stock}</span>
      </div>
      <div class="is-card-body">
        <p class="is-card-brand">${product.brand}</p>
        <h3 class="is-card-title">${product.title}</h3>
        <div class="is-card-rating">
          <span class="stars">${stars}</span>
          <span class="count">(${reviewCount.toLocaleString('en-IN')})</span>
        </div>
        <div class="is-card-pricing">
          <span class="is-card-price">₹${product.price.toLocaleString('en-IN')}</span>
          <span class="is-card-old-price">₹${originalPrice.toLocaleString('en-IN')}</span>
        </div>
        ${product.freeDelivery ? '<span class="is-card-delivery">🚚 Free Delivery</span>' : ''}
      </div>
    </article>
  `
}
