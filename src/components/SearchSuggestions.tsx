import { resolveProductImage } from '../data/catalog'
import { formatINR } from '../utils/currency'
import { useSearchSuggestions, TRENDING, type Props } from '../hooks/useSearchSuggestions'

/** Renders the matched substring in bold, leaving the rest as-is. */
function Highlight({ text, term }: { text: string; term: string }) {
  const at = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <strong>{text.slice(at, at + term.length)}</strong>
      {text.slice(at + term.length)}
    </>
  )
}

export function SearchSuggestions({
  query,
  scope,
  open,
  onPickProduct,
  onPickTerm,
  onSeeAll,
  registerHandle,
}: Props) {
  const {
    rows,
    total,
    byDepartment,
    active,
    setActive,
    recent,
    trimmed,
    isEmptyQuery,
    optionId,
  } = useSearchSuggestions({ query, scope, open, onPickProduct, onPickTerm, registerHandle })

  if (!open) return null

  return (
    <div
      className="suggestions"
      id="search-suggestions"
      data-testid="search-suggestions"
      role="listbox"
      aria-label="Search suggestions"
    >
      {isEmptyQuery ? (
        <>
          {recent.length > 0 ? (
            <>
              <div className="suggest-group">Recent</div>
              {recent.map((term, i) => (
                <button
                  key={`recent-${term}`}
                  type="button"
                  role="option"
                  id={optionId(i)}
                  aria-selected={active === i}
                  className={`suggest-term${active === i ? ' is-active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => onPickTerm(term)}
                >
                  {term}
                </button>
              ))}
            </>
          ) : null}
          <div className="suggest-group">Trending now</div>
          {TRENDING.map((term, i) => {
            const index = recent.length + i
            return (
              <button
                key={`trending-${term}`}
                type="button"
                role="option"
                id={optionId(index)}
                aria-selected={active === index}
                className={`suggest-term${active === index ? ' is-active' : ''}`}
                onMouseEnter={() => setActive(index)}
                onClick={() => onPickTerm(term)}
              >
                {term}
              </button>
            )
          })}
        </>
      ) : rows.length === 0 ? (
        <div className="suggest-foot" role="status">
          <span>No product matches “{trimmed}” yet.</span>
          <button type="button" className="linkish" onClick={onSeeAll}>
            Browse all products
          </button>
        </div>
      ) : (
        <>
          <div className="suggest-group">Products</div>
          {rows.map((row, i) => {
            const p = row.product
            const price = Number(p.price) || 0
            const rating = Number(p.starrating) || 0
            const stock = p.stock > 0 ? (p.stock <= 10 ? `${p.stock} left` : 'in stock') : 'out of stock'
            return (
              <button
                key={p.id}
                type="button"
                role="option"
                id={optionId(i)}
                aria-selected={active === i}
                className={`suggest-row${active === i ? ' is-active' : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => onPickProduct(p, row.departmentId)}
              >
                <span className="grayscale suggest-thumb">
                  <img
                    src={
                      resolveProductImage(p.imageurl, { categoryId: p.categoryid, name: p.productname, seed: p.id })
                    }
                    alt=""
                  />
                </span>
                <span className="suggest-main">
                  <span className="suggest-name">
                    <Highlight text={p.productname} term={trimmed} />
                  </span>
                  <span className="suggest-meta">
                    {row.departmentName}
                    {rating > 0 ? ` · ${rating.toFixed(1)} ★` : ''} · {stock}
                  </span>
                </span>
                <span className="suggest-price">{formatINR(price)}</span>
              </button>
            )
          })}

          {byDepartment.length > 0 ? (
            <>
              <div className="suggest-group">In categories</div>
              {byDepartment.map((d, i) => {
                const index = rows.length + i
                return (
                  <button
                    key={d.id}
                    type="button"
                    role="option"
                    id={optionId(index)}
                    aria-selected={active === index}
                    className={`suggest-row suggest-cat${active === index ? ' is-active' : ''}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => onPickTerm(trimmed, d.id)}
                  >
                    <span>“{trimmed}” in {d.name}</span>
                    <span className="suggest-meta">
                      {d.count} result{d.count === 1 ? '' : 's'}
                    </span>
                  </button>
                )
              })}
            </>
          ) : null}

          <div className="suggest-foot">
            <span>↑↓ to move · Enter to open · Esc to close</span>
            <button type="button" className="section-link linkish" onClick={onSeeAll}>
              See all {total} result{total === 1 ? '' : 's'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default SearchSuggestions
