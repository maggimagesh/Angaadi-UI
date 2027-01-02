import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  detailHref,
  discountOf,
  stockLine,
  useProductActions,
  type CardProduct,
} from '../hooks/useProductActions'
import { formatINR } from '../utils/currency'
import { artUrl } from './art'
import { db, tid } from './names'
import { Btn, BtnLink, Icon, Sheet } from './ui'

const pic = (p: CardProduct) => artUrl({ image: p.image, name: p.title, categoryId: p.categoryId, seed: p.id })

export const Rating = ({ rating, count }: { rating?: number; count?: number }) =>
  rating ? (
    <p>
      <span className={db('num')}>★ {rating.toFixed(1)}</span>
      {count ? <span className={db('m num')}> ({count.toLocaleString('en-IN')})</span> : null}
    </p>
  ) : (
    <p className={db('m')}>Not rated yet</p>
  )

export const Price = ({ p, testId }: { p: CardProduct; testId?: string }) => {
  const off = discountOf(p)
  return (
    <p>
      <span className={db('p num')} {...(testId ? tid(testId) : {})}>
        {formatINR(p.price)}
      </span>{' '}
      {p.oldPrice && p.oldPrice > p.price ? <s className={db('num')}>{formatINR(p.oldPrice)}</s> : null}{' '}
      {off > 0 ? <span className={db('off')}>{off}% off</span> : null}
    </p>
  )
}

const stockText = (p: CardProduct) =>
  p.inStock && typeof p.stockCount === 'number' && p.stockCount > 0
    ? `${p.stockCount} on the shelf`
    : p.inStock
      ? stockLine(p).text
      : 'Out of stock'

function QuickLook({ p, onClose }: { p: CardProduct; onClose: () => void }) {
  const { addToCart } = useProductActions(p)
  return (
    <Sheet
      title={p.title}
      onClose={onClose}
      size="w"
      id={`quickview-backdrop-${p.id}`}
      closeId={`quickview-close-${p.id}`}
    >
      <div className={db('g')}>
        <div className={db('c6')}>
          <img src={pic(p)} alt="" style={{ borderRadius: 20, background: 'var(--well)' }} />
        </div>
        <div className={db('c6 stack')}>
          {p.brand ? <p className={db('b m')}>{p.brand}</p> : null}
          <Rating rating={p.rating} count={p.ratingsCount} />
          <div className={db('t')}>
            <Price p={p} />
          </div>
          {p.description ? <p>{p.description}</p> : null}
          <p className={db('m')}>
            {stockText(p)}. {p.inStock ? stockLine({ ...p, stockCount: undefined }).text : ''}
          </p>
          <Btn
            go
            disabled={!p.inStock}
            onClick={() => {
              addToCart()
              onClose()
            }}
          >
            Add to basket
          </Btn>
          <BtnLink to={detailHref(p)}>Full details</BtnLink>
        </div>
      </div>
    </Sheet>
  )
}

export function Card({ product: p }: { product: CardProduct }) {
  const [look, setLook] = useState(false)
  const { addToCart, toggleWishlist, toggleCompare, wishlisted, comparing } = useProductActions(p)
  const id = p.id
  const title = `product-card-${id}-title`
  return (
    <article {...tid(`product-card-${id}`)} className={db('card up')} aria-labelledby={title}>
      <Link className={db('pic')} to={detailHref(p)} tabIndex={-1} aria-hidden="true">
        <img {...tid(`prod-image-${id}`)} src={pic(p)} alt="" loading="lazy" width={720} height={720} />
      </Link>
      <div className={db('tools')}>
        <button
          type="button"
          className={db('ico')}
          data-testid={`wishlist-toggle-${id}`}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? `Remove ${p.title} from wishlist` : `Save ${p.title} for later`}
          onClick={toggleWishlist}
        >
          <Icon n="heart" />
        </button>
        <button
          type="button"
          className={db('ico look')}
          {...tid(`result-quickview-${id}`)}
          aria-label={`Quick look at ${p.title}`}
          onClick={() => setLook(true)}
        >
          <Icon n="eye" />
        </button>
      </div>
      <div className={db('txt')}>
        <h3 id={title}>
          <Link to={detailHref(p)}>{p.title}</Link>
        </h3>
        <Rating rating={p.rating} count={p.ratingsCount} />
        <Price p={p} testId={`result-price-${id}`} />
        <p className={db(p.inStock ? 'm' : 'b')}>{stockText(p)}</p>
        {p.inStock ? (
          <Btn
            {...tid(`result-addtocart-${id}`)}
            aria-label={`Add ${p.title} to basket`}
            done="In your basket"
            onClick={addToCart}
          >
            Add to basket
          </Btn>
        ) : (
          <Btn
            {...tid(`result-addtocart-${id}`)}
            aria-label={`Save ${p.title} until it is back in stock`}
            onClick={toggleWishlist}
          >
            {wishlisted ? 'Saved' : 'Save for later'}
          </Btn>
        )}
        <label className={`${db('ck')} ${db('cmp')}`}>
          <input
            type="checkbox"
            {...tid(`compare-checkbox-${id}`)}
            aria-label={`Compare ${p.title}`}
            checked={comparing}
            onChange={toggleCompare}
          />
          <span>Compare</span>
        </label>
      </div>
      {look ? <QuickLook p={p} onClose={() => setLook(false)} /> : null}
    </article>
  )
}
