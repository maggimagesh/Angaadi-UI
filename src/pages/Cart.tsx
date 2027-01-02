import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cart'
import { useWishlistStore } from '../store/wishlist'
import { Footer } from '../components/Footer'
import { PriceTag } from '../components/PriceTag'
import { deliveryDate } from '../utils/delivery'
import { EmptyState } from '../components/States'
import { formatINR } from '../utils/currency'
import { calculateSummary, formatMoney, lineTotal } from '../lib/pricing'
import { resolveProductImage } from '../data/catalog'
import { useTheme } from '../theme/useTheme'
import '../styles/cart.css'

export default function CartPage() {
  const { theme } = useTheme()
  const isPeacock = theme === 'peacock'
  const navigate = useNavigate()
  const items = useCartStore((s) => s.items)
  const fetchServerCart = useCartStore((s) => s.fetchServerCart)
  const updateQty = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)
  const clear = useCartStore((s) => s.clear)
  const totalItems = useCartStore((s) => s.totalItems)()

  const wishAdd = useWishlistStore((s) => s.add)
  const wishCount = useWishlistStore((s) => s.items.length)

  const [coupon, setCoupon] = useState('')
  const [couponNote, setCouponNote] = useState<string | null>(null)

  // One pricing calculation for every figure on the page: GST is already
  // included in item prices, so the total is subtotal + delivery only.
  const pricing = calculateSummary(
    items.map((item) => ({
      price: item.price,
      oldPrice: item.oldPrice,
      qty: item.qty,
      freeDelivery: item.freeDelivery,
    }))
  )

  useEffect(() => {
    void fetchServerCart()
  }, [fetchServerCart])

  if (items.length === 0) {
    return (
      <main className="app-main">
        <div className="cart-lines" style={{ margin: '20px 0' }}>
          <div className="cart-head">
            <h1>{isPeacock ? 'Your basket is empty' : 'Shopping Cart'}</h1>
          </div>
          <div style={{ paddingTop: 20 }}>
            <EmptyState
            title={isPeacock ? "Nothing in the basket yet." : "Your cart is empty."}
            body="Anything you add stays here for 30 days, on this device. Two places worth starting:"
            actions={[
              { label: "Browse today's price drops", variant: 'primary', href: '/' },
              { label: `Open your wishlist (${wishCount})`, href: '/wishlist' },
            ]}
            />
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="app-main">
      <div className="cart-layout">
        <div className="cart-lines">
          <div className="cart-head">
            <h1>{isPeacock ? 'Everything checks out?' : 'Shopping Cart'}</h1>
            <span className="meta">{isPeacock ? 'Your basket' : 'Price'}</span>
          </div>

          {items.map((item) => (
            <article className="cart-line" key={item.id} data-testid={`cart-line-${item.id}`}>
              <span className="grayscale cart-thumb">
                <img
                  src={resolveProductImage(item.image, { name: item.name, seed: item.id })}
                  alt={item.name}
                  loading="lazy"
                />
              </span>

              <div>
                {item.brand ? <div className="kicker">{item.brand}</div> : null}
                <h3>{item.name}</h3>
                <div className="cart-line-unit">{formatINR(item.price)} each</div>
                {item.options?.storage || item.options?.color ? (
                  <div className="cart-line-unit">
                    {[item.options?.storage, item.options?.color].filter(Boolean).join(' · ')}
                  </div>
                ) : null}
                <div className="cart-line-stock">In stock</div>
                <div className="cart-line-unit" style={{ marginTop: 2 }}>
                  {item.freeDelivery || pricing.deliveryBase === 0
                    ? `Eligible for FREE delivery ${deliveryDate(2)}`
                    : `Delivery by ${deliveryDate(4)}`}
                </div>

                <div className="cart-line-tools">
                  <div className="qty-stepper is-small">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      disabled={item.qty <= 1}
                      onClick={() => updateQty(item.id, item.qty - 1)}
                    >
                      −
                    </button>
                    <span className="value">{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => updateQty(item.id, item.qty + 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="linkish"
                    aria-label={`Remove ${item.name} from cart`}
                    onClick={() => void removeItem(item.id)}
                  >
                    Delete
                  </button>

                  <button
                    type="button"
                    className="linkish"
                    onClick={() => {
                      wishAdd({
                        id: item.id,
                        name: item.name,
                        brand: item.brand,
                        image: item.image,
                        price: item.price,
                        oldPrice: item.oldPrice,
                        inStock: true,
                      })
                      void removeItem(item.id)
                    }}
                  >
                    Save for later
                  </button>
                </div>
              </div>

              <PriceTag value={lineTotal(item)} className="cart-line-total" />
            </article>
          ))}

          <div className="cart-line-tools" style={{ paddingTop: 14 }}>
            <button
              type="button"
              className="linkish"
              onClick={() => navigate('/products?category=all')}
            >
              ← Continue shopping
            </button>
            <button type="button" className="linkish" onClick={clear}>
              {isPeacock ? 'Clear basket' : 'Clear cart'}
            </button>
          </div>

          <div className="cart-foot">
            <span>
              Subtotal ({totalItems} item{totalItems === 1 ? '' : 's'}):
            </span>
            <strong data-testid="cart-summary-subtotal-foot">{formatMoney(pricing.subtotal)}</strong>
          </div>
        </div>

        <aside className="summary-aside" aria-label="Order summary">
          <div className="summary-sticky">
            <div className="cart-foot" style={{ padding: '0 0 12px', justifyContent: 'flex-start' }}>
              <span>
                Subtotal ({totalItems} item{totalItems === 1 ? '' : 's'}):
              </span>
              <strong>{formatMoney(pricing.subtotal)}</strong>
            </div>

            <label className="check-row" style={{ marginBottom: 12 }}>
              <input type="checkbox" id="cart-gift" data-testid="cart-gift" />
              This order contains a gift
            </label>

            <h2>{isPeacock ? 'The bill, plainly' : 'Order summary'}</h2>

            <div className="summary-lines">
              <div className="summary-row" data-testid="cart-summary-mrp">
                <span className="k">MRP total</span>
                <span>{formatMoney(pricing.mrpTotal)}</span>
              </div>
              {pricing.youSave > 0 ? (
                <div className="summary-row is-saving" data-testid="cart-summary-discount">
                  <span>Discount (you save)</span>
                  <span>−{formatMoney(pricing.youSave)}</span>
                </div>
              ) : null}
              <div className="summary-row" data-testid="cart-summary-subtotal">
                <span className="k">
                  Subtotal ({totalItems} item{totalItems === 1 ? '' : 's'})
                </span>
                <PriceTag value={pricing.subtotal} />
              </div>
              <div className="summary-row" data-testid="cart-summary-delivery">
                <span className="k">
                  Delivery
                  {pricing.amountToFreeDelivery > 0 ? (
                    <span className="summary-hint" data-testid="cart-summary-free-delivery-hint">
                      Add {formatMoney(pricing.amountToFreeDelivery)} more for free delivery
                    </span>
                  ) : null}
                </span>
                <span>{pricing.deliveryFee === 0 ? 'Free' : formatMoney(pricing.deliveryFee)}</span>
              </div>
              <div className="summary-row" data-testid="cart-summary-gst">
                <span className="k">GST (included)</span>
                <span style={{ color: 'var(--color-neutral-700)' }} data-testid="cart-summary-tax-included">
                  {formatMoney(pricing.taxIncluded)}
                </span>
              </div>
            </div>

            <div className="summary-total" data-testid="cart-summary-total">
              <span className="k">Order total</span>
              <PriceTag value={pricing.total} className="v" />
            </div>

            <Link className="btn btn-primary btn-block" to="/checkout">
              {isPeacock ? 'Proceed to checkout' : 'Proceed to Buy'}
            </Link>
            <Link className="btn btn-secondary btn-block" to="/products?category=all">
              Continue shopping
            </Link>

            <div className="coupon-box">
              <div className="kicker" style={{ marginBottom: 8 }}>Coupon</div>
              <form
                className="coupon-field"
                onSubmit={(e) => {
                  e.preventDefault()
                  setCouponNote(
                    coupon.trim()
                      ? `${coupon.trim().toUpperCase()} is not valid on this cart.`
                      : 'Enter a code first.'
                  )
                }}
              >
                <input
                  placeholder="Enter code"
                  aria-label="Coupon code"
                  id="cart-coupon"
                  data-testid="cart-coupon"
                  value={coupon}
                  onChange={(e) => {
                    setCoupon(e.target.value)
                    setCouponNote(null)
                  }}
                />
                <button type="submit" className="btn btn-secondary">
                  Apply
                </button>
              </form>
              {couponNote ? (
                <div className="summary-note" role="status">
                  {couponNote}
                </div>
              ) : null}
            </div>

            <div className="summary-note">
              Delivering to <strong style={{ color: 'var(--color-text)' }}>600001, Chennai</strong> ·
              change at checkout. Cash on delivery available.
            </div>
          </div>
        </aside>
      </div>

      <Footer />
    </main>
  )
}
