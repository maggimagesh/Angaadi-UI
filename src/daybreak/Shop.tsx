import { Link } from 'react-router-dom'
import { DEPARTMENTS, productsHref } from '../data/catalog'
import { ITEMS_PER_PAGE, PRICE_BANDS, useProductsListing } from '../hooks/useProductsListing'
import { Card } from './Card'
import { scene } from './art'
import { db } from './names'
import { Btn, BtnLink, Check, Empty, Head, Icon, Page, Seg, Sheet, Skeletons, Win } from './ui'

const LINES: Record<number, string> = {
  1: 'Phones that earn their pocket.',
  2: 'Open one and get going.',
  3: 'Big pictures, booked installation.',
  4: 'Sound you can hear through.',
  5: 'Worn well, packed well.',
  6: 'Quiet help around the house.',
  7: 'Skin, hair and a clean shave.',
  8: 'One more chapter.',
  9: 'Get moving.',
  10: 'The weekly list, done.',
  11: 'Time, steps and sleep.',
  21: 'Controllers, mice and headsets.',
  22: 'Small things, checked twice.',
  23: 'For the ones who wait by the door.',
  24: 'Kit for the road and the garage.',
  25: 'Sit, sleep, store.',
}
const SORTS = [
  ['relevance', 'Relevance'],
  ['price-low', 'Price, low to high'],
  ['price-high', 'Price, high to low'],
  ['rating', 'Top rated'],
] as const
const VIEWS = [
  ['grid', 'Grid'],
  ['list', 'List'],
] as const
const SHORT = 6

export default function Shop() {
  const s = useProductsListing()
  const department = DEPARTMENTS.find((d) => d.slug === s.categoryParam)
  const title = s.searchQuery
    ? `“${s.searchQuery}”`
    : (department?.name ?? (s.categoryParam === 'all' ? 'Every shelf' : s.categoryName))
  const lede = s.searchQuery
    ? `${s.searched.length} match${s.searched.length === 1 ? '' : 'es'} on ${department ? 'this shelf' : 'the shelves'}.`
    : department
      ? LINES[department.id]
      : 'One counter, every department, real stock counts.'
  const found = `${s.results.length} product${s.results.length === 1 ? '' : 's'}`
  const { filters, counts } = s
  const count = (n: number) => <span className={db('m num')}>{n}</span>

  const filterFields = (
    <>
      <fieldset>
        <legend className={db('b')}>Price</legend>
        {PRICE_BANDS.map((b) => (
          <Check key={b.id} checked={filters.bands.includes(b.id)} onChange={() => s.toggleBand(b.id)}>
            {b.label} {count(counts.band[b.id] ?? 0)}
          </Check>
        ))}
      </fieldset>
      <fieldset>
        <legend className={db('b')}>Brand</legend>
        {(s.showAllBrands ? s.availableBrands : s.availableBrands.slice(0, SHORT)).map((b) => (
          <Check key={b} checked={filters.brands.includes(b)} onChange={() => s.toggleBrand(b)}>
            {b} {count(counts.brand[b] ?? 0)}
          </Check>
        ))}
        {s.availableBrands.length > SHORT ? (
          <button type="button" className={db('link')} onClick={() => s.setShowAllBrands((v) => !v)}>
            {s.showAllBrands ? 'Show fewer' : `${s.availableBrands.length - SHORT} more`}
          </button>
        ) : null}
      </fieldset>
      <fieldset>
        <legend className={db('b')}>Rating</legend>
        {[4, 3].map((r) => (
          <Check
            key={r}
            checked={filters.minRating === r}
            onChange={() => s.setFilters((f) => ({ ...f, minRating: f.minRating === r ? 0 : r }))}
          >
            {r} and up {count(counts.rating[r] ?? 0)}
          </Check>
        ))}
      </fieldset>
      <div>
        <Check
          sw
          data-testid="in-stock-switch"
          checked={filters.inStockOnly}
          onChange={(e) => s.setFilters((f) => ({ ...f, inStockOnly: e.target.checked }))}
        >
          In stock only
        </Check>
        <Check
          sw
          checked={filters.freeDeliveryOnly}
          onChange={(e) => s.setFilters((f) => ({ ...f, freeDeliveryOnly: e.target.checked }))}
        >
          Free delivery
        </Check>
      </div>
    </>
  )
  const turn = (page: number) => {
    s.setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <Page data-testid="products-page">
      <Head key={title} title={title} lede={lede} />
      {!s.searchQuery && (department?.id === 6 || department?.id === 25) ? (
        <img
          className={db('banner')}
          src={scene('home-room')}
          width={2400}
          height={1029}
          alt="A calm grey living room with a television, sofa, air purifier, tower fan and robot vacuum, and an orange sun in the window"
        />
      ) : null}
      <nav
        className={db('chips slide')}
        style={{ marginTop: 36 }}
        aria-label="Departments"
        data-testid="shelf-source-list"
      >
        <Link
          className={db(`chip${s.categoryParam === 'all' ? ' here' : ''}`)}
          aria-current={s.categoryParam === 'all' ? 'page' : undefined}
          to="/products?category=all"
        >
          All
        </Link>
        {DEPARTMENTS.map((d) => (
          <Link
            key={d.id}
            className={db(`chip${d === department ? ' here' : ''}`)}
            aria-current={d === department ? 'page' : undefined}
            data-testid={`source-${d.slug}`}
            to={productsHref(d.id, d.slug)}
          >
            {d.chip ?? d.name}
          </Link>
        ))}
      </nav>

      <div className={db('g')} style={{ marginTop: 40 }}>
        <aside className={db('c3 stick deskf')} aria-label="Filters">
          <Win flat>{filterFields}</Win>
        </aside>
        <div className={db('c9 stack')} style={{ gap: 20 }}>
          <div className={db('row between')}>
            <p className={db('b num')} role="status">
              {s.isLoading ? 'Counting the shelf' : found}
            </p>
            <div className={db('row')}>
              <span className={db('mobf')}>
                <Btn onClick={() => s.setDrawerOpen(true)}>Filters</Btn>
              </span>
              <Seg
                label="View mode"
                prefix="view"
                options={VIEWS}
                value={s.viewMode}
                onPick={s.setViewMode}
              />
              <select
                className={db('in')}
                style={{ width: 'auto', borderRadius: 99 }}
                aria-label="Sort by"
                data-testid="sort-select"
                value={s.sortBy}
                onChange={(e) => s.setSortBy(e.target.value as typeof s.sortBy)}
              >
                {SORTS.map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {s.activeChips.length > 0 ? (
            <div className={db('chips')}>
              {s.activeChips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={db('chip')}
                  aria-label={`Remove filter ${c.label}`}
                  onClick={c.clear}
                >
                  {c.label} <Icon n="close" />
                </button>
              ))}
              <button type="button" className={db('chip')} onClick={s.clearAll}>
                Clear all
              </button>
            </div>
          ) : null}

          {s.usingFallback && !s.isLoading ? (
            <p className={db('note')} role="status" data-testid="sample-note">
              These are sample products. The live catalogue returned nothing for this shelf.{' '}
              <button type="button" className={db('link')} onClick={() => void s.loadProducts()}>
                Try again
              </button>
            </p>
          ) : null}

          {s.isLoading ? (
            <Skeletons count={ITEMS_PER_PAGE} />
          ) : s.results.length === 0 ? (
            <Empty
              title="Nothing matches that."
              body={
                s.searched.length
                  ? `Loosen a filter and ${s.searched.length} come back.`
                  : 'Try another word, or walk along the other shelves.'
              }
            >
              {s.searched.length ? (
                <Btn go onClick={s.clearAll}>
                  Clear filters
                </Btn>
              ) : (
                <BtnLink go to="/products?category=all">
                  Every shelf
                </BtnLink>
              )}
            </Empty>
          ) : (
            <div className={db(`cards ${s.viewMode === 'list' ? 'list' : ''}`)}>
              {s.pageItems.map((p) => (
                <Card key={p.id} product={p} />
              ))}
            </div>
          )}

          {!s.isLoading && s.totalPages > 1 ? (
            <nav
              className={db('row')}
              aria-label="Pagination"
              style={{ justifyContent: 'center', marginTop: 24 }}
            >
              <Btn
                disabled={s.currentPage === 1}
                aria-label="Previous page"
                onClick={() => turn(s.currentPage - 1)}
              >
                Previous
              </Btn>
              {Array.from({ length: s.totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === s.totalPages || Math.abs(n - s.currentPage) < 3)
                .map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={db(`chip num${n === s.currentPage ? ' here' : ''}`)}
                    aria-label={`Page ${n}`}
                    aria-current={n === s.currentPage ? 'page' : undefined}
                    onClick={() => turn(n)}
                  >
                    {n}
                  </button>
                ))}
              <Btn
                disabled={s.currentPage === s.totalPages}
                aria-label="Next page"
                onClick={() => turn(s.currentPage + 1)}
              >
                Next
              </Btn>
            </nav>
          ) : null}
        </div>
      </div>

      {s.drawerOpen ? (
        <Sheet title="Filters" onClose={() => s.setDrawerOpen(false)}>
          {filterFields}
          <div className={db('row')}>
            <Btn go onClick={() => s.setDrawerOpen(false)}>
              Show {found}
            </Btn>
            <Btn onClick={s.clearAll}>Clear all</Btn>
          </div>
        </Sheet>
      ) : null}
    </Page>
  )
}
