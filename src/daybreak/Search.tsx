import { useCallback, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ProductItem } from '../api/products'
import { DEPARTMENTS } from '../data/catalog'
import {
  pushRecentSearch,
  TRENDING,
  useSearchSuggestions,
  type SuggestionsHandle,
} from '../hooks/useSearchSuggestions'
import { storeCategoryInfo } from '../utils/categoryStorage'
import { formatINR } from '../utils/currency'
import { artUrl } from './art'
import { db, tid } from './names'
import { Btn, Icon, Sheet } from './ui'

const SCOPES = [
  ['all', 'All'],
  ['phones', 'Mobiles'],
  ['laptops', 'Laptops'],
  ['audio', 'Audio'],
  ['accessories', 'Accessories'],
]

function Marked({ text, term }: { text: string; term: string }) {
  const at = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + term.length)}</mark>
      {text.slice(at + term.length)}
    </>
  )
}

export function Search({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('all')
  const handle = useRef<SuggestionsHandle | null>(null)
  const [activeId, setActiveId] = useState<string>()

  const registerHandle = useCallback((h: SuggestionsHandle) => {
    handle.current = h
    setActiveId(h.activeId)
  }, [])

  // The term travels in router state: the listing's URL parameters are a fixed contract.
  const openTerm = useCallback(
    (term: string, categoryId?: number) => {
      pushRecentSearch(term)
      onClose()
      const d = DEPARTMENTS.find((x) => x.id === categoryId)
      if (d) storeCategoryInfo(d.id, d.slug)
      navigate(d ? `/products?categoryId=${d.id}&category=${d.slug}` : '/products?category=all', {
        state: { searchQuery: term.trim() },
      })
    },
    [navigate, onClose],
  )
  const openProduct = useCallback(
    (p: ProductItem, departmentId: number) => {
      pushRecentSearch(query)
      onClose()
      navigate(`/product/${p.categoryid ?? departmentId}/${p.id}`)
    },
    [navigate, onClose, query],
  )

  const s = useSearchSuggestions({
    query,
    scope,
    open: true,
    onPickProduct: openProduct,
    onPickTerm: openTerm,
    registerHandle,
  })

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      handle.current?.move(e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === 'Enter' && handle.current?.commit()) {
      e.preventDefault()
    }
  }
  const option = (i: number) => ({
    type: 'button' as const,
    role: 'option',
    id: s.optionId(i),
    'aria-selected': s.active === i,
    onMouseEnter: () => s.setActive(i),
  })

  return (
    <Sheet title="Search" onClose={onClose} size="top" plain>
      <form
        className={db('spot')}
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          openTerm(query)
        }}
      >
        <Icon n="search" />
        <input
          {...tid('search-input')}
          autoFocus
          role="combobox"
          aria-label="Search products and brands"
          aria-expanded="true"
          aria-controls="search-suggestions"
          aria-activedescendant={activeId}
          autoComplete="off"
          placeholder="Search the shop"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <select
          {...tid('search-category')}
          className={`${db('in')} ${db('scope')}`}
          aria-label="Search in"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
        >
          {SCOPES.map(([v, t]) => (
            <option key={v} value={v} data-testid={`option-${v}`}>
              {t}
            </option>
          ))}
        </select>
        <button type="submit" className={db('ico')} aria-label="Search" {...tid('search-submit')}>
          <Icon n="arrow" />
        </button>
      </form>
      <div
        className={`${db('db')} ${db('hits')}`}
        {...tid('search-suggestions')}
        role="listbox"
        aria-label="Suggestions"
      >
        {s.isEmptyQuery ? (
          <>
            {s.recent.length > 0 ? <p className={db('b')}>Recent</p> : null}
            {s.recent.length > 0 ? (
              <div className={db('chips')}>
                {s.recent.map((t, i) => (
                  <button key={t} {...option(i)} className={db('chip')} onClick={() => openTerm(t)}>
                    {t}
                  </button>
                ))}
              </div>
            ) : null}
            <p className={db('b')}>Trending now</p>
            <div className={db('chips')}>
              {TRENDING.map((t, i) => (
                <button
                  key={t}
                  {...option(s.recent.length + i)}
                  className={db('chip')}
                  onClick={() => openTerm(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </>
        ) : s.rows.length === 0 ? (
          <p className={db('m')} role="status">
            Nothing called “{s.trimmed}” yet. Try a brand or a department.
          </p>
        ) : (
          <>
            {s.rows.map(({ product: p, departmentName, departmentId }, i) => (
              <button
                key={p.id}
                {...option(i)}
                className={db('hit')}
                onClick={() => openProduct(p, departmentId)}
              >
                <img
                  src={artUrl({ image: p.imageurl, name: p.productname, categoryId: p.categoryid, seed: p.id })}
                  alt=""
                />
                <span>
                  <Marked text={p.productname} term={s.trimmed} />
                  <span className={db('m')} style={{ display: 'block' }}>
                    {departmentName}, {p.stock > 0 ? `${p.stock} on the shelf` : 'out of stock'}
                  </span>
                </span>
                <span className={db('num')} style={{ flex: 'none' }}>
                  {formatINR(Number(p.price) || 0)}
                </span>
              </button>
            ))}
            <div className={db('chips')}>
              {s.byDepartment.map((d, i) => (
                <button
                  key={d.id}
                  {...option(s.rows.length + i)}
                  className={db('chip')}
                  onClick={() => openTerm(s.trimmed, d.id)}
                >
                  {d.name}, {d.count}
                </button>
              ))}
            </div>
            <div>
              <Btn onClick={() => openTerm(query)}>
                See {s.total === 1 ? 'the one match' : `all ${s.total} matches`}
              </Btn>
            </div>
          </>
        )}
      </div>
    </Sheet>
  )
}
