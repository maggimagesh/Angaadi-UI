import { PaginationOld } from '../components/PaginationOld'
import { ProductCard, ProductRow, ProductCardSkeleton } from '../components/ProductCard'
import { Footer } from '../components/Footer'
import { EmptyState } from '../components/States'
import { FilterIcon, GridIcon, ListIcon, CloseIcon } from '../components/icons'
import { storeCategoryInfo } from '../utils/categoryStorage'
import { DEPARTMENTS, productsHref } from '../data/catalog'
import { sampleShelfCount } from '../data/sampleCatalog'
import '../styles/products-listing-old.css'
import { useProductsListing, ITEMS_PER_PAGE, PRICE_BANDS } from '../hooks/useProductsListing'
const BRANDS_COLLAPSED = 4

export default function ProductsListing() {
  const {
    isPeacock,
    navigate,
    categoryParam,
    allProducts,
    isLoading,
    usingFallback,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    filters,
    setFilters,
    showAllBrands,
    setShowAllBrands,
    drawerOpen,
    setDrawerOpen,
    currentPage,
    setCurrentPage,
    searchQuery,
    loadProducts,
    searched,
    availableBrands,
    counts,
    results,
    totalPages,
    startIndex,
    pageItems,
    categoryName,
    activeChips,
    clearAll,
    toggleBand,
    toggleBrand,
    shelfCounts,
  } = useProductsListing()


  /** The filter groups, shared verbatim by the rail and the drawer. */
  const filterGroups = (
    <>
      <div className="filter-group-label">Price</div>
      <div className="filter-options">
        {PRICE_BANDS.map((band) => {
          const on = filters.bands.includes(band.id)
          return (
            <label key={band.id} className={`filter-option${on ? ' is-on' : ''}`}>
              <input type="checkbox" checked={on} onChange={() => toggleBand(band.id)} />
              {band.label} <span className="count">({counts.band[band.id] ?? 0})</span>
            </label>
          )
        })}
      </div>

      <div className="filter-group-label">Brand</div>
      <div className="filter-options">
        {availableBrands.length === 0 ? (
          <span className="count">No brands in this department yet.</span>
        ) : null}
        {(showAllBrands ? availableBrands : availableBrands.slice(0, BRANDS_COLLAPSED)).map((brand) => {
          const on = filters.brands.includes(brand)
          return (
            <label key={brand} className={`filter-option${on ? ' is-on' : ''}`}>
              <input type="checkbox" checked={on} onChange={() => toggleBrand(brand)} />
              {brand} <span className="count">({counts.brand[brand] ?? 0})</span>
            </label>
          )
        })}
        {availableBrands.length > BRANDS_COLLAPSED ? (
          <button type="button" className="filter-more" onClick={() => setShowAllBrands((v) => !v)}>
            {showAllBrands ? 'Show fewer' : `+ ${availableBrands.length - BRANDS_COLLAPSED} more`}
          </button>
        ) : null}
      </div>

      <div className="filter-group-label">Rating</div>
      <div className="filter-options">
        {[4, 3].map((r) => {
          const on = filters.minRating === r
          return (
            <label key={r} className={`filter-option${on ? ' is-on' : ''}`}>
              <input
                type="checkbox"
                checked={on}
                onChange={() => setFilters((f) => ({ ...f, minRating: on ? 0 : r }))}
              />
              {r}★ &amp; above <span className="count">({counts.rating[r] ?? 0})</span>
            </label>
          )
        })}
      </div>

      <div className="filter-group-label">Availability</div>
      <div className="filter-options">
        {isPeacock ? (
          <div className="tg-switch-row">
            <span>
              In stock only <span className="count">({counts.inStock})</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={filters.inStockOnly}
              aria-label="In stock only"
              data-testid="in-stock-switch"
              className={`tg-switch${filters.inStockOnly ? ' is-on' : ''}`}
              onClick={() => setFilters((f) => ({ ...f, inStockOnly: !f.inStockOnly }))}
            >
              <span className="tg-switch-thumb" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <label className={`filter-option${filters.inStockOnly ? ' is-on' : ''}`}>
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => setFilters((f) => ({ ...f, inStockOnly: e.target.checked }))}
            />
            In stock only <span className="count">({counts.inStock})</span>
          </label>
        )}
        <label className={`filter-option${filters.freeDeliveryOnly ? ' is-on' : ''}`}>
          <input
            type="checkbox"
            checked={filters.freeDeliveryOnly}
            onChange={(e) => setFilters((f) => ({ ...f, freeDeliveryOnly: e.target.checked }))}
          />
          Free delivery <span className="count">({counts.freeDelivery})</span>
        </label>
      </div>
    </>
  )

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price-low', label: 'Price ↑' },
    { value: 'price-high', label: 'Price ↓' },
    { value: 'rating', label: 'Rating' },
  ] as const
  const segmentedSort = (
    <div className="tg-segmented" role="group" aria-label="Sort by" data-testid="sort-segmented">
      {sortOptions.map((o) => (
        <button
          key={o.value}
          type="button"
          className={sortBy === o.value ? 'is-active' : ''}
          aria-pressed={sortBy === o.value}
          data-testid={`sort-${o.value}`}
          onClick={() => setSortBy(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
  const sortControl = (
    <select
      aria-label="Sort by"
      className="sort-select"
      value={sortBy}
      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
    >
      <option value="relevance">Sort: Relevance</option>
      <option value="price-low">Sort: Price low → high</option>
      <option value="price-high">Sort: Price high → low</option>
      <option value="rating">Sort: Rating</option>
    </select>
  )

  const bandSummary = filters.bands
    .map((id) => PRICE_BANDS.find((b) => b.id === id)?.label)
    .filter(Boolean)
    .join(', ')

  return (
    <main className="app-main">
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb">
          <li>
            <button type="button" onClick={() => navigate('/')}>
              Home
            </button>
          </li>
          <li>/</li>
          <li aria-current="page">{categoryName}</li>
          {searchQuery ? (
            <>
              <li>/</li>
              <li>“{searchQuery}”</li>
            </>
          ) : null}
        </ol>
      </nav>

      {/* Below 1200px the rail collapses into this bar. */}
      <div className="filter-bar">
        <button type="button" className="btn btn-secondary" onClick={() => setDrawerOpen(true)}>
          <FilterIcon size={15} />
          Filters
          {activeChips.length > 0 ? <span className="count-badge">{activeChips.length}</span> : null}
        </button>
        {activeChips.map((chip) => (
          <span className="tag tag-accent" key={chip.key}>
            {chip.label}
            <button
              type="button"
              className="chip-remove"
              aria-label={`Remove filter ${chip.label}`}
              onClick={chip.clear}
            >
              ✕
            </button>
          </span>
        ))}
        {activeChips.length > 0 ? (
          <button type="button" className="rail-clear" onClick={clearAll}>
            Clear all
          </button>
        ) : null}
        <span className="filter-bar-count">
          {results.length} result{results.length === 1 ? '' : 's'}
        </span>
        {sortControl}
      </div>

      <div className="listing-layout">
        <aside className="filter-rail" aria-label="Filters">
          {isPeacock ? (
            <nav className="tg-source" aria-label="Shelves" data-testid="shelf-source-list">
              <p className="tg-source-title">Shelves</p>
              {DEPARTMENTS.slice(0, 8).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`tg-source-item${categoryParam === d.slug ? ' is-active' : ''}`}
                  aria-current={categoryParam === d.slug ? 'page' : undefined}
                  data-testid={`source-${d.slug}`}
                  onClick={() => {
                    storeCategoryInfo(d.id, d.slug)
                    navigate(productsHref(d.id, d.slug))
                  }}
                >
                  <span>{d.chip ?? d.name}</span>
                  <span className="tg-source-count">{shelfCounts[d.slug] ?? sampleShelfCount(d.id)}</span>
                </button>
              ))}
            </nav>
          ) : null}
          <div className="rail-head">
            <span>Filters</span>
            <button type="button" className="rail-clear" onClick={clearAll}>
              Clear
            </button>
          </div>
          {filterGroups}
        </aside>

        <div className="results-col">
          <div className="results-head">
            <div>
              <h1>{searchQuery ? `“${searchQuery}”` : categoryName}</h1>
              <div className="results-count">
                <strong>
                  {results.length} result{results.length === 1 ? '' : 's'}
                </strong>
                {' · '}
                {categoryName}
                {bandSummary ? ` · ${bandSummary}` : ''}
                {filters.inStockOnly ? ' · in stock' : ''}
              </div>
            </div>

            <div className="results-tools">
              {activeChips.slice(0, 3).map((chip) => (
                <span className="tag tag-accent hide-on-mobile" key={chip.key}>
                  {chip.label}
                  <button
                    type="button"
                    className="chip-remove"
                    aria-label={`Remove filter ${chip.label}`}
                    onClick={chip.clear}
                  >
                    ✕
                  </button>
                </span>
              ))}
              {isPeacock ? segmentedSort : sortControl}
              <div className="view-toggle" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'is-active' : ''}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                >
                  <GridIcon size={15} />
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'is-active' : ''}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                >
                  <ListIcon size={15} />
                </button>
              </div>
            </div>
          </div>

          {usingFallback ? (
            <p className="sample-note" role="status" data-testid="sample-note">
              Showing the standing sample shelves while the live catalogue
              reconnects. Prices and ratings match the product pages.
              <button type="button" className="linkish" onClick={() => void loadProducts()}>
                Try again
              </button>
            </p>
          ) : null}

          {isLoading ? (
            <div className="pgrid" role="status" aria-label="Loading products">
              {Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
                <ProductCardSkeleton key={i} index={i} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: '20px' }}>
              {allProducts.length === 0 ? (
                <EmptyState
                  title="Nothing is listed in this department yet."
                  body="The catalogue has no active products here. Another department will have stock."
                  actions={[
                    { label: 'Browse all products', variant: 'primary', href: '/products?category=all' },
                    { label: 'Back to home', href: '/' },
                  ]}
                />
              ) : (
                <EmptyState
                  title={`No matches${bandSummary ? ` ${bandSummary.toLowerCase()}` : ''} with these filters.`}
                  body={`Your filters are fighting each other. Drop one and we'll show ${searched.length} result${searched.length === 1 ? '' : 's'}.`}
                  actions={[
                    ...(filters.bands.length
                      ? [
                          {
                            label: 'Remove price cap',
                            variant: 'primary' as const,
                            onClick: () => setFilters((f) => ({ ...f, bands: [] })),
                          },
                        ]
                      : []),
                    { label: 'Clear all filters', onClick: clearAll },
                  ]}
                />
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="pgrid">
              {pageItems.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="prow-list">
              {pageItems.map((product) => (
                <ProductRow key={product.id} product={product} />
              ))}
            </div>
          )}

          {!isLoading && results.length > 0 ? (
            <PaginationOld
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => {
                setCurrentPage(page)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              meta={
                <>
                  Showing {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, results.length)} of{' '}
                  {results.length} · {ITEMS_PER_PAGE} per page
                </>
              }
            />
          ) : null}
        </div>
      </div>

      {drawerOpen ? (
        <>
          <div
            className="filter-drawer-backdrop"
            role="presentation"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="filter-drawer" role="dialog" aria-modal="true" aria-label="Filters">
            <div className="drawer-head">
              <h2>Filters</h2>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close filters"
                onClick={() => setDrawerOpen(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>
            {filterGroups}
            <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
              <button type="button" className="btn btn-primary" onClick={() => setDrawerOpen(false)}>
                Show {results.length} result{results.length === 1 ? '' : 's'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={clearAll}>
                Clear all
              </button>
            </div>
          </div>
        </>
      ) : null}

      <Footer />
    </main>
  )
}
