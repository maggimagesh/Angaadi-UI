import { Link } from 'react-router-dom'
import { mockReviews, mockRatingDistribution } from '../data/mockData'
import { Footer } from '../components/Footer'
import { ErrorState } from '../components/States'
import { PriceTag } from '../components/PriceTag'
import { deliveryDate } from '../utils/delivery'
import {
  HeartIcon,
  CompareIcon,
  Stars,
  TruckIcon,
  ReturnIcon,
  ShieldIcon,
  LockIcon,
} from '../components/icons'
import { formatINR } from '../utils/currency'
import { resolveProductImage } from '../data/catalog'
import '../styles/product-details.css'
import { useProductDetails, STORAGE_OPTIONS, COLOUR_OPTIONS } from '../hooks/useProductDetails'

export default function ProductDetails() {
  const {
    isPeacock,
    navigate,
    product,
    loading,
    error,
    imageIndex,
    setImageIndex,
    storage,
    setStorage,
    colour,
    setColour,
    quantity,
    setQuantity,
    related,
    openSuccess,
    wishToggle,
    compareToggle,
    loadProduct,
    images,
    specRows,
    price,
    oldPrice,
    savings,
    rating,
    ratingsCount,
    inStock,
    lowStock,
    wishlisted,
    comparing,
    backToCategory,
    addToCart,
  } = useProductDetails()


  if (loading) {
    return (
      <main className="app-main">
        <div className="pdp-top">
          <div className="pdp-gallery">
            <div className="pdp-thumbs">
              {Array.from({ length: 4 }).map((_, i) => (
                <div className="sk sk-cell" key={i} style={{ height: 78, animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
            <div className="sk sk-cell" style={{ minHeight: 420 }} />
          </div>
          <div className="pdp-info">
            <div className="sk sk-cell" style={{ height: 12, width: '30%' }} />
            <div className="sk sk-cell" style={{ height: 40, width: '85%', marginTop: 12 }} />
            <div className="sk sk-cell" style={{ height: 16, width: '50%', marginTop: 12 }} />
            <div className="sk sk-cell" style={{ height: 90, marginTop: 24 }} />
            <div className="sk sk-cell" style={{ height: 44, marginTop: 24 }} />
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="app-main">
        <div style={{ padding: '24px 0' }}>
          <ErrorState
            operation="/products/by-ids"
            title={error ? "We couldn't load this product." : 'This product is no longer listed.'}
            body={
              error
                ? 'The catalogue service didn’t answer in time. Your cart is safe.'
                : 'It may have been removed, or the id in the URL is wrong.'
            }
            actions={[
              { label: 'Retry', variant: 'primary', onClick: () => void loadProduct() },
              { label: 'Back to the department', onClick: backToCategory },
            ]}
          />
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="app-main">
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb">
          <li>
            <button type="button" onClick={() => navigate('/')}>Home</button>
          </li>
          <li>/</li>
          <li>
            <button type="button" onClick={backToCategory}>
              {product.categories?.description || product.categories?.categoryname || 'Products'}
            </button>
          </li>
          <li>/</li>
          <li aria-current="page">{product.productname}</li>
        </ol>
      </nav>

      <div className="pdp-top">
        <div className="pdp-gallery">
          {isPeacock ? (
            <div className="tg-window-bar pdp-window-bar">
              <span className="tg-window-title">
                {product.categories?.description || 'Shelf'} — {product.brand}
              </span>
            </div>
          ) : null}
          <div className="pdp-thumbs">
            {images.map((src, i) => (
              <button
                type="button"
                key={src}
                className={`grayscale pdp-thumb${i === imageIndex ? ' is-active' : ''}`}
                aria-label={`View image ${i + 1}`}
                aria-pressed={i === imageIndex}
                onClick={() => setImageIndex(i)}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
          <div className="grayscale pdp-main-well">
            <img src={images[imageIndex]} alt={product.productname} />
          </div>
        </div>

        <div className="pdp-info">
          <h1 className="pdp-title">{product.productname}</h1>

          <a className="pdp-byline" href="#specifications">
            Visit the {product.brand} Store
            {product.categories?.description ? ` · ${product.categories.description}` : ''}
          </a>

          {rating > 0 ? (
            <div className="pdp-ratingline">
              <span className="rating-chip">{rating.toFixed(1)}</span>
              <Stars rating={rating} size={16} />
              <a href="#reviews" className="rating-count">
                {ratingsCount.toLocaleString('en-IN')} ratings
              </a>
            </div>
          ) : null}

          <div className="pdp-price-block">
            <div className="pdp-price-row">
              {savings > 0 ? (
                <span className="pdp-discount">
                  -{product.discountpercent || Math.round((savings / oldPrice) * 100)}%
                </span>
              ) : null}
              <PriceTag value={price} className="pdp-price" />
            </div>
            {savings > 0 ? (
              <div className="pdp-price-note">
                M.R.P: <span className="strike">{formatINR(oldPrice)}</span> · you save{' '}
                {formatINR(savings)}
              </div>
            ) : null}
            <div className="pdp-price-note">
              Inclusive of all taxes{product.freedelivery ? ' · no delivery charge on this item' : ''}
            </div>
          </div>

          <div className="pdp-options">
            <div>
              <div className="kicker" style={{ marginBottom: 8 }}>Storage</div>
              <div className="opt-row">
                {STORAGE_OPTIONS.map((option) => (
                  <button
                    type="button"
                    key={option.value}
                    className={`opt-btn${storage === option.value ? ' is-selected' : ''}`}
                    aria-pressed={storage === option.value}
                    onClick={() => setStorage(option.value)}
                  >
                    {option.value}
                    {option.premium > 0 ? ` · +${formatINR(option.premium)}` : ''}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="kicker" style={{ marginBottom: 8 }}>
                Colour{isPeacock ? ` — ${colour}` : ''}
              </div>
              <div className="opt-row">
                {COLOUR_OPTIONS.map((option) => (
                  <button
                    type="button"
                    key={option}
                    className={`opt-btn${isPeacock ? ' tg-swatch' : ''}${colour === option ? ' is-selected' : ''}`}
                    aria-pressed={colour === option}
                    aria-label={option}
                    title={option}
                    data-testid={isPeacock ? `swatch-${option.toLowerCase().replace(/\s+/g, '-')}` : undefined}
                    onClick={() => setColour(option)}
                  >
                    {isPeacock ? (
                      <span
                        className="tg-swatch-dot"
                        data-colour={option}
                        aria-hidden="true"
                      />
                    ) : (
                      option
                    )}
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* ── the buy box ───────────────────────────────────────────────── */}
        <aside className="pdp-buybox" aria-label="Buying options">
          <PriceTag value={price} className="bb-price" />

          <div className="bb-delivery tg-delivery-box">
            {product.freedelivery ? (
              <>
                <strong>FREE delivery</strong> {deliveryDate(2)}
              </>
            ) : (
              <>Delivery by {deliveryDate(4)}</>
            )}
          </div>
          <div className="bb-note">Order within 6 hrs 12 mins · Deliver to Chennai 600001</div>

          <div className={`bb-stock${inStock ? '' : ' is-out'}`}>
            {inStock ? 'In stock' : 'Currently unavailable'}
          </div>
          {inStock && lowStock ? (
            <div className="bb-note" style={{ color: 'var(--color-price)', fontWeight: 700 }}>
              Only {product.stock} left — order soon
            </div>
          ) : null}

          <div>
            <div className="kicker" style={{ marginBottom: 6 }}>Quantity</div>
            <div className="qty-stepper is-small">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="value" aria-live="polite">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="pdp-buy">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!inStock}
              onClick={addToCart}
            >
              {inStock ? (isPeacock ? 'Add to basket' : 'Add to Cart') : 'Out of stock'}
            </button>

            <button
              type="button"
              className="btn btn-buy"
              disabled={!inStock}
              onClick={() => {
                addToCart()
                navigate('/cart')
              }}
            >
              Buy Now
            </button>

            <div className="pdp-buy-row">
              <button
                type="button"
                className={`btn btn-secondary${wishlisted ? ' is-on' : ''}`}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={wishlisted}
                onClick={() =>
                  wishToggle({
                    id: product.id,
                    name: product.productname,
                    brand: product.brand,
                    image: images[0],
                    price,
                    oldPrice: oldPrice || undefined,
                    inStock,
                    categoryId: product.categoryid,
                  })
                }
              >
                <HeartIcon size={16} filled={wishlisted} />
                {wishlisted ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                className={`btn btn-secondary${comparing ? ' is-on' : ''}`}
                aria-label="Add to compare"
                aria-pressed={comparing}
                onClick={() => {
                  const ok = compareToggle({
                    id: product.id,
                    name: product.productname,
                    brand: product.brand,
                    image: images[0],
                    price,
                    rating,
                    ratingsCount,
                    categoryId: product.categoryid,
                    specs: specRows.reduce<Record<string, string>>((acc, r) => {
                      acc[r.label] = r.value
                      return acc
                    }, {}),
                  })
                  if (!ok) openSuccess('Compare holds four products. Remove one first.')
                }}
              >
                <CompareIcon size={16} />
                Compare
              </button>
            </div>
          </div>

          <div className="bb-secure">
            <LockIcon size={13} />
            Secure transaction
          </div>
          <div className="bb-note">Sold by Angaadi Retail · Dispatched from Chennai</div>
        </aside>

        <div className="pdp-assurance">
          <div>
            <ReturnIcon size={22} />
            <div className="t">7-day returns</div>
            <div className="d">Door pickup</div>
          </div>
          <div>
            <ShieldIcon size={22} />
            <div className="t">1-year warranty</div>
            <div className="d">{product.brand} India</div>
          </div>
          <div>
            <TruckIcon size={22} />
            <div className="t">Cash on delivery</div>
            <div className="d">Available at 600001</div>
          </div>
        </div>
      </div>

      <div className="pdp-lower">
        <div className="pdp-specs" id="specifications">
          <h2>Specifications</h2>
          {(specRows.length > 0
            ? specRows
            : [
                { label: 'Brand', value: product.brand },
                { label: 'Model', value: product.productname },
                { label: 'Storage', value: storage },
                { label: 'Colour', value: colour },
                { label: 'Warranty', value: `1 year · ${product.brand} India` },
                { label: 'In the box', value: 'Unit, charger, cable, GST invoice' },
                { label: 'Returns', value: '14 days · doorstep pickup' },
              ]
          ).length > 0 ? (
            <table className="table">
              <tbody>
                {(specRows.length > 0
                  ? specRows
                  : [
                      { label: 'Brand', value: product.brand },
                      { label: 'Model', value: product.productname },
                      { label: 'Storage', value: storage },
                      { label: 'Colour', value: colour },
                      { label: 'Warranty', value: `1 year · ${product.brand} India` },
                      { label: 'In the box', value: 'Unit, charger, cable, GST invoice' },
                      { label: 'Returns', value: '14 days · doorstep pickup' },
                    ]
                ).map((row) => (
                  <tr key={row.label}>
                    <td className="spec-key">{row.label}</td>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>The seller has not published a spec sheet for this unit.</p>
          )}

          <h2>About this product</h2>
          {product.productdetails ? <p>{product.productdetails}</p> : null}
          {product.description ? <p>{product.description}</p> : null}
          {!product.productdetails && !product.description ? (
            <p>No description has been published for this product.</p>
          ) : null}

          {product.keyfeatures?.['Key Features']?.length ? (
            <>
              <h2>Key features</h2>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: 'var(--color-neutral-800)' }}>
                {product.keyfeatures['Key Features'].map((feature) => (
                  <li key={feature} style={{ marginBottom: 6 }}>
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <div className="pdp-reviews" id="reviews">
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2>Reviews</h2>
          </div>

          {rating > 0 ? (
            <div className="review-summary">
              <div>
                <div className="review-score">{rating.toFixed(1)}</div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>
                  {ratingsCount.toLocaleString('en-IN')} ratings
                </div>
              </div>
              <div className="review-bars">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const key = (['one', 'two', 'three', 'four', 'five'] as const)[star - 1]
                  const count = mockRatingDistribution[key] ?? 0
                  const totalRated = Object.values(mockRatingDistribution).reduce((a, b) => a + b, 0) || 1
                  const pct = Math.round((count / totalRated) * 100)
                  return (
                    <div className="review-bar" key={star}>
                      <span className="lab">{star}★</span>
                      <span className="track">
                        <span className="fill" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="pct">{pct}%</span>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>
              No one has rated this product yet.
            </p>
          )}

          {mockReviews.map((review) => (
            <div className="review-item" key={review.id}>
              <div className="review-head">
                <Stars rating={review.rating} size={13} />
                <strong style={{ fontSize: 14 }}>{review.headline}</strong>
              </div>
              <p>{review.body}</p>
              <div className="review-meta">
                {review.userName}
                {review.verifiedPurchase ? ' · verified purchase' : ''} · {review.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      {related.length > 0 ? (
        <section className="shelf">
          <div className="section-head">
            <h2>Compared with these</h2>
            <Link className="section-link" to="/compare">
              Open compare →
            </Link>
          </div>
          <div className="compact-grid">
            {related.map((item) => (
              <Link
                className="compact-cell"
                key={item.id}
                to={`/product/${item.categoryid}/${item.id}`}
              >
                <span className="grayscale compact-well">
                  <img
                    src={
                      resolveProductImage(item.imageurl, { categoryId: item.categoryid, name: item.productname, seed: item.id })
                    }
                    alt=""
                    loading="lazy"
                  />
                </span>
                <h3>{item.productname}</h3>
                <span className="compact-price">{formatINR(parseFloat(item.price) || 0)}</span>
                <span className="compact-meta">
                  {parseFloat(item.starrating) ? `${parseFloat(item.starrating).toFixed(1)} ★` : 'Not yet rated'}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <Footer />
    </main>
  )
}
