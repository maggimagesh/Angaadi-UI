/* Wishlist and compare. */
import { Link } from 'react-router-dom'
import { useCompareTable } from '../hooks/useCompareTable'
import { useCartStore } from '../store/cart'
import { useUIStore } from '../store/ui'
import { useWishlistStore } from '../store/wishlist'
import { formatINR } from '../utils/currency'
import { artUrl } from './art'
import { db, tid } from './names'
import { Btn, BtnLink, Empty, Head, Icon, Page } from './ui'

const SHELVES = '/products?category=all'

export function Wishlist() {
  const { items, remove, clear } = useWishlistStore()
  const add = useCartStore((s) => s.addByProductId)
  const toast = useUIStore((s) => s.openSuccess)
  const move = ({ id, name, brand, image, price, oldPrice }: (typeof items)[number]) => {
    void add(id, 1, { name, brand, image, price, oldPrice })
    remove(id)
  }
  const ready = items.filter((i) => i.inStock)
  return (
    <Page {...tid('wishlist-page')}>
      <Head
        title="Saved for later"
        lede={items.length ? `${items.length} waiting. Prices update while you think.` : undefined}
      />
      {items.length === 0 ? (
        <Empty title="Nothing saved yet." body="Tap the heart on any product and it waits here.">
          <BtnLink go to={SHELVES}>
            Browse the shelves
          </BtnLink>
        </Empty>
      ) : (
        <>
          <div className={db('row')} style={{ marginTop: 32 }}>
            <Btn
              go
              disabled={!ready.length}
              onClick={() => {
                ready.forEach(move)
                toast('Everything in stock is in your basket')
              }}
            >
              Move all to basket
            </Btn>
            <Btn onClick={clear}>Clear list</Btn>
          </div>
          <div className={db('cards')} style={{ marginTop: 32 }}>
            {items.map((i) => {
              const href = `/product/${i.categoryId ?? 1}/${i.id}`
              const drop = i.savedPrice - i.price
              return (
                <article key={i.id} className={db('card up')} {...tid(`wishlist-item-${i.id}`)}>
                  <Link className={db('pic')} to={href} tabIndex={-1} aria-hidden="true">
                    <img
                      src={artUrl({ image: i.image, name: i.name, categoryId: i.categoryId, seed: i.id })}
                      alt=""
                      loading="lazy"
                    />
                  </Link>
                  <div className={db('tools')}>
                    <button
                      type="button"
                      className={db('ico')}
                      aria-label={`Remove ${i.name} from wishlist`}
                      data-testid={`wishlist-remove-${i.id}`}
                      onClick={() => remove(i.id)}
                    >
                      <Icon n="close" />
                    </button>
                  </div>
                  <div className={db('txt')}>
                    <h3>
                      <Link to={href}>{i.name}</Link>
                    </h3>
                    <p className={db('p num')}>{formatINR(i.price)}</p>
                    <p className={db(drop > 0 || !i.inStock ? 'b' : 'm')}>
                      {!i.inStock
                        ? 'Out of stock'
                        : drop > 0
                          ? `${formatINR(drop)} less than when you saved it`
                          : 'Same price as when you saved it'}
                    </p>
                    <Btn disabled={!i.inStock} data-testid={`wishlist-move-${i.id}`} onClick={() => move(i)}>
                      {i.inStock ? 'Move to basket' : 'Waiting for stock'}
                    </Btn>
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}
    </Page>
  )
}

export function Compare() {
  const { items, remove, clear, addByProductId, rows, freeSlots } = useCompareTable()
  return (
    <Page {...tid('compare-page')}>
      <Head title="Side by side" lede="Up to four products, same rows, no winners declared." />
      {items.length === 0 ? (
        <Empty title="Nothing to compare yet." body="Tick Compare on any product to line up as many as four.">
          <BtnLink go to={SHELVES}>
            Browse the shelves
          </BtnLink>
        </Empty>
      ) : (
        <>
          <div className={db('row')} style={{ marginTop: 32 }}>
            {freeSlots > 0 ? <BtnLink to={SHELVES}>Add a product</BtnLink> : null}
            <Btn onClick={clear}>Clear all</Btn>
          </div>
          <div className={db('win')} style={{ marginTop: 24 }}>
            <div className={db('scroll')} tabIndex={0} role="group" aria-label="Comparison table">
              <table style={{ minWidth: 160 + items.length * 210 }}>
                <thead>
                  <tr>
                    <th style={{ width: 150 }}>
                      <span className={db('sr')}>Specification</span>
                    </th>
                    {items.map((i) => (
                      <th key={i.id} scope="col">
                        <img
                          src={artUrl({ image: i.image, name: i.name, categoryId: i.categoryId, seed: i.id })}
                          alt=""
                          width={150}
                        />
                        <Link to={`/product/${i.categoryId ?? 1}/${i.id}`}>{i.name}</Link>
                        <br />
                        <button
                          type="button"
                          className={db('link')}
                          aria-label={`Remove ${i.name}`}
                          data-testid={`compare-remove-${i.id}`}
                          onClick={() => remove(i.id)}
                        >
                          Remove
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.key}>
                      <td>{r.key}</td>
                      {r.values.map((v, i) => (
                        <td key={items[i].id} className={db(`num${r.differs ? ' b' : ''}`)}>
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td />
                    {items.map(({ id, name, brand, image, price }) => (
                      <td key={id}>
                        <Btn
                          done="In your basket"
                          data-testid={`compare-addtocart-${id}`}
                          onClick={() => void addByProductId(id, 1, { name, brand, image, price })}
                        >
                          Add to basket
                        </Btn>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </Page>
  )
}
