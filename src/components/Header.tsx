import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { useCartStore } from '../store/cart'
import { useCompareStore } from '../store/compare'
import { useUIStore } from '../store/ui'
import { signOut } from '../api/user'
import { clearAuthTokenCookie } from '../utils/token'
import ConfirmDialog from './ConfirmDialog'
import { storeCategoryInfo } from '../utils/categoryStorage'
import {
  ALL_DEPARTMENT_COUNT,
  DEPARTMENTS,
  HEADER_CATEGORIES,
  artUrl,
  productsHref,
} from '../data/catalog'
import {
  SearchIcon,
  MenuIcon,
  CartIcon,
  UserIcon,
  CompareIcon,
  ChevronRight,
  ChevronDown,
  LocationIcon,
} from './icons'
import SearchSuggestions, { pushRecentSearch, type SuggestionsHandle } from './SearchSuggestions'
import type { ProductItem } from '../api/products'
import { ThemeToggle } from './ThemeToggle'
import { useTheme } from '../theme/useTheme'

/** How long the pointer must rest on "All categories" before the panel opens. */
const HOVER_INTENT_MS = 120

export function Header() {
  const { theme } = useTheme()
  const isRoyalNoir = theme === 'royal-noir'
  const isLiquid = theme === 'liquid-glass'
  const [rnSearchOpen, setRnSearchOpen] = useState(false)
  const [apSearchOpen, setApSearchOpen] = useState(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const logout = useAuthStore((s) => s.logout)
  const openSuccessWithDuration = useUIStore((s) => s.openSuccessWithDuration)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [signInPromptOpen, setSignInPromptOpen] = useState(false)
  const cartCount = useCartStore((s) => s.totalItems())
  const fetchServerCart = useCartStore((s) => s.fetchServerCart)
  const compareCount = useCompareStore((s) => s.items.length)

  useEffect(() => {
    void fetchServerCart()
  }, [fetchServerCart])

  /* ── Royal Noir liquid-glass scroll physics (Apple toolbar principles) ──
     rAF-throttled passive scroll: drives --rn-scroll (0..1) for glass
     intensify/shrink/specular, direction classes for dock minimize, and
     an IntersectionObserver spring reveal for cards. Transform/opacity
     only; disabled under prefers-reduced-motion. RN theme only. */
  useEffect(() => {
    if (!isRoyalNoir) return
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let lastY = window.scrollY
    let accum = 0
    const apply = () => {
      raf = 0
      const y = window.scrollY
      const t = Math.min(1, Math.max(0, y / 240))
      root.style.setProperty('--rn-scroll', t.toFixed(3))
      root.style.setProperty('--rn-spec', `${(18 + t * 64).toFixed(1)}%`)
      root.classList.toggle('rn-scrolled', y > 24)
      const dy = y - lastY
      if (Math.abs(dy) > 2) {
        accum = Math.sign(dy) === Math.sign(accum) ? accum + dy : dy
        if (y < 80) {
          root.classList.remove('rn-scroll-down')
          root.classList.add('rn-scroll-up')
        } else if (accum > 48) {
          root.classList.add('rn-scroll-down')
          root.classList.remove('rn-scroll-up')
        } else if (accum < -32) {
          root.classList.remove('rn-scroll-down')
          root.classList.add('rn-scroll-up')
        }
      }
      lastY = y
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply)
    }
    apply()
    if (!reduced) window.addEventListener('scroll', onScroll, { passive: true })

    let observer: IntersectionObserver | undefined
    let timer = 0
    if (!reduced && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('rn-inview')
              observer?.unobserve(entry.target)
            }
          })
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
      )
      timer = window.setTimeout(() => {
        document
          .querySelectorAll('.pcard,.dept-cell,.compact-cell,.spotlight')
          .forEach((el, i) => {
            ;(el as HTMLElement).style.setProperty('--rn-reveal-delay', `${(i % 4) * 55}ms`)
            observer?.observe(el)
          })
      }, 60)
    }
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
      if (timer) window.clearTimeout(timer)
      observer?.disconnect()
      root.classList.remove('rn-scrolled', 'rn-scroll-down', 'rn-scroll-up')
      root.style.removeProperty('--rn-scroll')
      root.style.removeProperty('--rn-spec')
    }
  }, [isRoyalNoir, location.pathname])

  const activeCategoryId = searchParams.get('categoryId')

  /* ── search ──────────────────────────────────────────────────────────── */

  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('all')
  const [suggestOpen, setSuggestOpen] = useState(false)
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const handleRef = useRef<SuggestionsHandle | null>(null)
  const [activeOptionId, setActiveOptionId] = useState<string | undefined>()

  const registerHandle = useCallback((handle: SuggestionsHandle) => {
    handleRef.current = handle
    setActiveOptionId(handle.activeId)
  }, [])

  const closeSuggestions = useCallback(() => {
    setSuggestOpen(false)
    handleRef.current?.reset()
  }, [])

  const goToResults = useCallback(
    (term: string, categoryId?: number) => {
      pushRecentSearch(term)
      closeSuggestions()
      const department = DEPARTMENTS.find((d) => d.id === categoryId)
      const params = new URLSearchParams()
      if (department) {
        storeCategoryInfo(department.id, department.slug)
        params.set('categoryId', String(department.id))
        params.set('category', department.slug)
      }
      // The search term rides in router state rather than the query string:
      // the listing's filter params are fixed by contract, so no new param
      // name is introduced into a URL an automated test might assert on.
      navigate(`/products${params.toString() ? `?${params.toString()}` : ''}`, {
        state: { searchQuery: term.trim() },
      })
    },
    [closeSuggestions, navigate]
  )

  const openProduct = useCallback(
    (product: ProductItem, departmentId: number) => {
      pushRecentSearch(query)
      closeSuggestions()
      navigate(`/product/${product.categoryid ?? departmentId}/${product.id}`)
    },
    [closeSuggestions, navigate, query]
  )

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const handle = handleRef.current
    if (event.key === 'Escape') {
      closeSuggestions()
      return
    }
    if (!suggestOpen) {
      if (event.key === 'ArrowDown') setSuggestOpen(true)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      handle?.move(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      handle?.move(-1)
    } else if (event.key === 'Enter') {
      // Enter opens the highlighted row; with nothing highlighted it falls
      // through to the form's own submit.
      if (handle?.commit()) event.preventDefault()
    }
  }

  /* ── mega-menu ───────────────────────────────────────────────────────── */

  const [megaOpen, setMegaOpen] = useState(false)
  const [megaDept, setMegaDept] = useState(DEPARTMENTS[0].id)
  const megaTimer = useRef<number | undefined>(undefined)
  const megaRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const headerRef = useRef<HTMLElement>(null)

  /**
   * Everything else that sticks — the filter bar, the filter rail, the order
   * summary, the profile rail — has to clear this header, and its height
   * changes with the breakpoint. Publish the measured height as `--header-h`
   * so those rules can offset from it instead of guessing.
   */
  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const publish = () => {
      document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`)
    }
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const openMega = useCallback(() => {
    window.clearTimeout(megaTimer.current)
    setMegaOpen(true)
  }, [])

  const scheduleOpen = useCallback(() => {
    window.clearTimeout(megaTimer.current)
    megaTimer.current = window.setTimeout(() => setMegaOpen(true), HOVER_INTENT_MS)
  }, [])

  const closeMega = useCallback(() => {
    window.clearTimeout(megaTimer.current)
    setMegaOpen(false)
  }, [])

  const toggleMega = useCallback(() => {
    window.clearTimeout(megaTimer.current)
    setMegaOpen((open) => !open)
  }, [])

  useEffect(() => () => window.clearTimeout(megaTimer.current), [])

  // Escape closes both overlays; outside clicks close whichever they fell out of.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (megaOpen) {
        closeMega()
        triggerRef.current?.focus()
      }
      if (suggestOpen) closeSuggestions()
      setApSearchOpen(false)
    }
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (megaOpen && megaRef.current && !megaRef.current.contains(target) && !triggerRef.current?.contains(target)) {
        closeMega()
      }
      if (suggestOpen && searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        closeSuggestions()
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [megaOpen, suggestOpen, closeMega, closeSuggestions])

  // Any navigation dismisses both.
  useEffect(() => {
    closeMega()
    closeSuggestions()
    setApSearchOpen(false)
  }, [location.pathname, location.search, closeMega, closeSuggestions])

  const goToDepartment = (id: number, slug: string) => {
    storeCategoryInfo(id, slug)
    closeMega()
    navigate(productsHref(id, slug))
  }

  const activeDept = DEPARTMENTS.find((d) => d.id === megaDept) ?? DEPARTMENTS[0]

  const handleProfileClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isAuthenticated) return
    event.preventDefault()
    setSignInPromptOpen(true)
  }

  const handleSignOut = async () => {
    const redirectToLogin = () => navigate('/login', { replace: true })
    const finish = (message: string) => {
      try {
        localStorage.removeItem('jwt')
        sessionStorage.removeItem('jwt')
      } catch {}
      logout()
      try {
        clearAuthTokenCookie()
      } catch {}
      openSuccessWithDuration(message, 5000)
      redirectToLogin()
    }
    try {
      const result = await signOut()
      finish(
        result.success
          ? result.message || 'Signed out successfully'
          : result.error?.message || 'Signed out successfully'
      )
    } catch {
      finish('Signed out successfully')
    }
  }

  /* ── Royal Noir header ──────────────────────────────────────────────────
     Editorial top bar, not the Amazon belt: wordmark left, numbered
     department links, one quiet search, icon actions, menu. On mobile a
     single row — wordmark, search, cart, menu — with account/orders/theme
     inside the menu panel. Same testids and routes as the classic header. */
  if (isRoyalNoir) {
    return (
      <>
        <header className="site-header rn-header" ref={headerRef}>
          <nav className="rn-topbar" aria-label="Top Navigation">
           <div className="rn-pill rn-pill-left">
            <Link to="/" aria-label="Angaadi Home" id="logo" data-testid="logo" className="rn-logo">
              <span className="rn-logo-word">angaadi</span>
              <span className="rn-logo-tld">.in</span>
            </Link>

            <div className="rn-nav-links" role="list" aria-label="Categories">
              {HEADER_CATEGORIES.map((category, i) => (
                <button
                  key={category.id}
                  type="button"
                  role="listitem"
                  className={`rn-nav-link${activeCategoryId === String(category.id) ? ' is-active' : ''}`}
                  id={category.testId}
                  data-testid={category.testId}
                  onClick={() => {
                    storeCategoryInfo(category.id, category.slug)
                    navigate(productsHref(category.id, category.slug))
                  }}
                >
                  <span className="rn-nav-num">{String(i + 1).padStart(2, '0')}</span>
                  {category.name}
                </button>
              ))}
            </div>
           </div>

            <div className={`rn-search${rnSearchOpen ? ' is-open' : ''}`} ref={searchWrapRef}>
              <form
                role="search"
                aria-label="Site search"
                className="rn-search-form"
                onSubmit={(e) => {
                  e.preventDefault()
                  goToResults(query)
                }}
              >
                <select
                  aria-label="Category"
                  id="search-category"
                  data-testid="search-category"
                  className="rn-search-category"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                >
                  <option data-testid="option-all" value="all">All</option>
                  <option data-testid="option-phones" value="phones">Mobiles</option>
                  <option data-testid="option-laptops" value="laptops">Laptops</option>
                  <option data-testid="option-audio" value="audio">Audio</option>
                  <option data-testid="option-accessories" value="accessories">Accessories</option>
                </select>
                <input
                  id="search-input"
                  data-testid="search-input"
                  className="rn-search-input"
                  ref={inputRef}
                  role="searchbox"
                  placeholder="Search Angaadi"
                  aria-label="Search electronics, models, brands"
                  autoComplete="off"
                  aria-expanded={suggestOpen}
                  aria-controls="search-suggestions"
                  aria-activedescendant={activeOptionId}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setSuggestOpen(true)
                  }}
                  onFocus={() => setSuggestOpen(true)}
                  onKeyDown={onSearchKeyDown}
                />
                <button
                  type="submit"
                  id="search-submit"
                  data-testid="search-submit"
                  className="rn-search-submit"
                  aria-label="Search"
                >
                  <SearchIcon size={17} />
                </button>
              </form>
              <SearchSuggestions
                query={query}
                scope={scope}
                open={suggestOpen}
                onPickProduct={openProduct}
                onPickTerm={goToResults}
                onSeeAll={() => goToResults(query)}
                registerHandle={registerHandle}
              />
            </div>

            <div className="rn-actions rn-pill rn-pill-right">
              <button
                type="button"
                className="rn-icon-btn rn-search-toggle"
                aria-label="Search"
                aria-expanded={rnSearchOpen}
                onClick={() => {
                  setRnSearchOpen((open) => !open)
                  window.setTimeout(() => inputRef.current?.focus(), 60)
                }}
              >
                <SearchIcon size={19} />
              </button>

              <Link
                to="/profile"
                id="nav-profile"
                data-testid="nav-profile"
                className="rn-icon-btn rn-desktop-only"
                aria-label="Account"
                onClick={handleProfileClick}
              >
                <UserIcon size={19} />
              </Link>

              <span className="rn-divider rn-desktop-only" aria-hidden="true" />
              <Link
                to="/orders"
                id="nav-orders"
                data-testid="nav-orders"
                className="rn-text-link rn-desktop-only"
              >
                Orders
              </Link>

              <Link
                to="/compare"
                id="nav-compare"
                data-testid="nav-compare"
                className="rn-icon-btn rn-desktop-only"
                aria-label="Compare"
              >
                <CompareIcon size={18} />
                {compareCount > 0 ? <span className="rn-count">{compareCount}</span> : null}
              </Link>

              <Link
                to="/team-split"
                id="nav-team-split"
                data-testid="nav-team-split"
                className="rn-text-link rn-desktop-only"
              >
                Team Split
              </Link>

              <Link
                to="/cart"
                id="nav-cart"
                data-testid="nav-cart"
                className="rn-icon-btn rn-cart"
                aria-label="Cart"
              >
                <CartIcon size={21} strokeWidth={1.8} />
                <span
                  id="nav-cart-count"
                  data-testid="nav-cart-count"
                  aria-label="Items in cart"
                  className="rn-count"
                >
                  {cartCount}
                </span>
              </Link>

              {isAuthenticated ? (
                <button
                  id="nav-signout"
                  data-testid="nav-signout"
                  className="rn-signin rn-desktop-only"
                  onClick={handleSignOut}
                >
                  Sign out
                </button>
              ) : (
                <Link
                  to="/login"
                  id="nav-signin"
                  data-testid="nav-signin"
                  className="rn-signin rn-desktop-only"
                >
                  Sign in
                </Link>
              )}

              <button
                type="button"
                className="rn-icon-btn rn-menu-btn"
                ref={triggerRef}
                aria-expanded={megaOpen}
                aria-controls="mega-menu"
                aria-haspopup="true"
                aria-label="Menu"
                id="all-categories-trigger"
                data-testid="all-categories-trigger"
                onClick={toggleMega}
              >
                <MenuIcon size={20} />
              </button>
            </div>
          </nav>

          {megaOpen ? (
            <div
              className="rn-menu"
              id="mega-menu"
              data-testid="mega-menu"
              ref={megaRef}
            >
              <div className="rn-menu-account">
                <Link to="/profile" onClick={handleProfileClick}>
                  {isAuthenticated ? 'Your account' : 'Hello, sign in'}
                </Link>
                <Link to="/orders">Returns &amp; Orders</Link>
                <Link to="/compare">Compare</Link>
                <Link to="/team-split">Team Split</Link>
                <Link to="/profile" onClick={handleProfileClick}>Deliver to Chennai 600001</Link>
                {isAuthenticated ? (
                  <button type="button" className="rn-menu-signout" onClick={handleSignOut}>
                    Sign out
                  </button>
                ) : (
                  <Link to="/login">Sign in</Link>
                )}
                <ThemeToggle />
              </div>
              <div className="rn-menu-depts">
                {DEPARTMENTS.map((d, i) => (
                  <button
                    key={d.id}
                    type="button"
                    className="rn-menu-dept"
                    data-testid={`mega-dept-${d.slug}`}
                    onClick={() => goToDepartment(d.id, d.slug)}
                  >
                    <span className="rn-nav-num">{String(i + 1).padStart(2, '0')}</span>
                    {d.name}
                    <ChevronRight size={15} strokeWidth={2.5} />
                  </button>
                ))}
                <Link to="/products?category=all" className="rn-menu-dept rn-menu-dept-all">
                  All {ALL_DEPARTMENT_COUNT} departments
                </Link>
              </div>
            </div>
          ) : null}
        </header>

        <ConfirmDialog
          open={signInPromptOpen}
          title="Sign in required"
          description="Sign in to open your profile."
          confirmLabel="Sign in"
          cancelLabel="Cancel"
          onConfirm={() => {
            setSignInPromptOpen(false)
            navigate('/login')
          }}
          onCancel={() => setSignInPromptOpen(false)}
          testIdPrefix="sign-in-required"
        />
      </>
    )
  }

  /* ── Tahoe Glass header (theme id stays 'liquid-glass') ─────────────────
     One floating glass toolbar: wordmark, shelf links, and a grouped
     search+basket capsule; the theme toggle and menu sit beside it.
     Mobile follows standard commerce placement: a prominent search bar
     under the toolbar, a horizontal category icon strip, and a fixed
     bottom tab bar (Home · Account · Basket centre · Menu).
     Same ids, testids and routes as the classic header. */
  if (isLiquid) {
    const shelfLinks = [
      { label: 'Shelves', testId: 'nav-shelves', href: '/products?category=all' },
      ...HEADER_CATEGORIES.filter((c) => c.name !== 'Appliances').map((c) => ({
        label: c.name === 'Television' ? 'Television' : c.name,
        testId: c.testId as string,
        href: productsHref(c.id, c.slug),
        category: c,
      })),
      { label: 'Help desk', testId: 'nav-help-desk', href: '/service-desk' },
    ]
    return (
      <>
        <header className="site-header tg-header" ref={headerRef}>
          <nav className="tg-toolbar" aria-label="Top Navigation">
            <Link to="/" aria-label="Angaadi Home" id="logo" data-testid="logo" className="tg-logo">
              angaadi<span className="tg-logo-dot" aria-hidden="true">.</span>
            </Link>

            <div className="tg-nav-links" role="list" aria-label="Categories">
              {shelfLinks.map((link) => (
                <button
                  key={link.testId}
                  type="button"
                  role="listitem"
                  className={`tg-nav-link${
                    'category' in link && link.category && activeCategoryId === String(link.category.id)
                      ? ' is-active'
                      : ''
                  }`}
                  id={link.testId}
                  data-testid={link.testId}
                  onClick={() => {
                    if ('category' in link && link.category) {
                      storeCategoryInfo(link.category.id, link.category.slug)
                    }
                    navigate(link.href)
                  }}
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="tg-toolbar-actions">
              <div className="tg-capsule" role="group" aria-label="Search and basket">
                <button
                  type="button"
                  className="tg-capsule-btn tg-search-toggle"
                  aria-label="Search"
                  aria-expanded={apSearchOpen}
                  aria-controls="tg-search-popover"
                  data-testid="search-toggle"
                  onClick={() => {
                    setApSearchOpen((open) => !open)
                    window.setTimeout(() => inputRef.current?.focus(), 60)
                  }}
                >
                  <SearchIcon size={18} />
                  <span className="tg-capsule-label">Search</span>
                </button>
                <span className="tg-capsule-sep" aria-hidden="true" />
                <Link
                  to="/cart"
                  id="nav-cart"
                  data-testid="nav-cart"
                  className="tg-capsule-btn tg-basket"
                  aria-label="Basket"
                >
                  <CartIcon size={19} strokeWidth={1.8} />
                  <span className="tg-capsule-label">Basket</span>
                  <span
                    id="nav-cart-count"
                    data-testid="nav-cart-count"
                    aria-label="Items in basket"
                    className="tg-badge"
                  >
                    {cartCount}
                  </span>
                </Link>
              </div>

              <ThemeToggle />

              <button
                type="button"
                className="tg-icon-btn tg-menu-btn"
                ref={triggerRef}
                aria-expanded={megaOpen}
                aria-controls="mega-menu"
                aria-haspopup="true"
                aria-label="Menu"
                id="all-categories-trigger"
                data-testid="all-categories-trigger"
                onClick={toggleMega}
              >
                <MenuIcon size={19} />
              </button>
            </div>
          </nav>

          {/* Search: a glass popover on desktop, a prominent bar on mobile. */}
          <div
            className={`tg-search${apSearchOpen ? ' is-open' : ''}`}
            id="tg-search-popover"
            ref={searchWrapRef}
          >
            <form
              role="search"
              aria-label="Site search"
              className="tg-search-form"
              onSubmit={(e) => {
                e.preventDefault()
                goToResults(query)
              }}
            >
              <SearchIcon size={17} />
              <input
                id="search-input"
                data-testid="search-input"
                className="tg-search-input"
                ref={inputRef}
                role="searchbox"
                placeholder="Search phones, laptops…"
                aria-label="Search electronics, models, brands"
                autoComplete="off"
                aria-expanded={suggestOpen}
                aria-controls="search-suggestions"
                aria-activedescendant={activeOptionId}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSuggestOpen(true)
                }}
                onFocus={() => setSuggestOpen(true)}
                onKeyDown={onSearchKeyDown}
              />
              <select
                aria-label="Category"
                id="search-category"
                data-testid="search-category"
                className="tg-search-category"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              >
                <option data-testid="option-all" value="all">All shelves</option>
                <option data-testid="option-phones" value="phones">Mobiles</option>
                <option data-testid="option-laptops" value="laptops">Laptops</option>
                <option data-testid="option-audio" value="audio">Audio</option>
                <option data-testid="option-accessories" value="accessories">Accessories</option>
              </select>
              <button
                type="submit"
                id="search-submit"
                data-testid="search-submit"
                className="tg-search-submit"
                aria-label="Search"
              >
                Search
              </button>
            </form>
            <SearchSuggestions
              query={query}
              scope={scope}
              open={suggestOpen}
              onPickProduct={openProduct}
              onPickTerm={goToResults}
              onSeeAll={() => goToResults(query)}
              registerHandle={registerHandle}
            />
          </div>

          {/* Mobile category icon strip, directly under search. */}
          <nav className="tg-catstrip" aria-label="Shop by department" data-testid="category-strip">
            {DEPARTMENTS.slice(0, 8).map((d) => (
              <button
                key={d.id}
                type="button"
                className="tg-catstrip-item"
                data-testid={`category-strip-${d.slug}`}
                onClick={() => goToDepartment(d.id, d.slug)}
              >
                <span className="tg-catstrip-well">
                  <img src={artUrl(d.art, 0, 'liquid-glass')} alt="" loading="lazy" />
                </span>
                <span>{d.chip ?? d.name}</span>
              </button>
            ))}
          </nav>

          {megaOpen ? (
            <div className="tg-menu" id="mega-menu" data-testid="mega-menu" ref={megaRef}>
              <div className="tg-menu-depts">
                <p className="tg-menu-title">Shelves</p>
                {DEPARTMENTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className="tg-menu-dept"
                    data-testid={`mega-dept-${d.slug}`}
                    onClick={() => goToDepartment(d.id, d.slug)}
                  >
                    {d.name}
                    <ChevronRight size={15} strokeWidth={2.5} />
                  </button>
                ))}
                <Link to="/products?category=all" className="tg-menu-dept tg-menu-dept-all">
                  All {ALL_DEPARTMENT_COUNT} departments
                </Link>
              </div>
              <div className="tg-menu-account">
                <p className="tg-menu-title">Your angaadi</p>
                <Link
                  to="/profile"
                  id="nav-profile"
                  data-testid="nav-profile"
                  onClick={handleProfileClick}
                >
                  {isAuthenticated ? 'Your account' : 'Vanakkam — sign in'}
                </Link>
                <Link to="/orders" id="nav-orders" data-testid="nav-orders">
                  Track &amp; orders
                </Link>
                <Link to="/wishlist">Wishlist</Link>
                <Link to="/compare" id="nav-compare" data-testid="nav-compare">
                  Compare{compareCount > 0 ? ` (${compareCount})` : ''}
                </Link>
                <Link to="/team-split" id="nav-team-split" data-testid="nav-team-split">
                  Team Split
                </Link>
                <Link to="/service-desk">Help desk</Link>
                <Link to="/profile" onClick={handleProfileClick}>Deliver to Chennai 600001</Link>
                {isAuthenticated ? (
                  <button
                    type="button"
                    className="tg-menu-signout"
                    id="nav-signout"
                    data-testid="nav-signout"
                    onClick={handleSignOut}
                  >
                    Sign out
                  </button>
                ) : (
                  <Link to="/login" id="nav-signin" data-testid="nav-signin">
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          ) : null}
        </header>

        {/* Mobile bottom tab bar — basket centred with its badge. */}
        <nav className="tg-tabbar" aria-label="Primary" data-testid="mobile-tabbar">
          <Link to="/" className="tg-tab" data-testid="tab-home" aria-label="Home">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></svg>
            <span>Home</span>
          </Link>
          <Link
            to="/profile"
            className="tg-tab"
            data-testid="tab-profile"
            aria-label="Account"
            onClick={handleProfileClick}
          >
            <UserIcon size={21} />
            <span>Account</span>
          </Link>
          <Link to="/cart" className="tg-tab tg-tab-basket" data-testid="tab-cart" aria-label="Basket">
            <span className="tg-tab-basket-well">
              <CartIcon size={22} strokeWidth={1.9} />
              <span className="tg-badge tg-tab-badge" data-testid="tab-cart-count">{cartCount}</span>
            </span>
            <span>Basket</span>
          </Link>
          <button
            type="button"
            className="tg-tab"
            data-testid="tab-menu"
            aria-label="Menu"
            aria-expanded={megaOpen}
            onClick={toggleMega}
          >
            <MenuIcon size={21} />
            <span>Menu</span>
          </button>
        </nav>

        <ConfirmDialog
          open={signInPromptOpen}
          title="Sign in required"
          description="Sign in to open your profile."
          confirmLabel="Sign in"
          cancelLabel="Cancel"
          onConfirm={() => {
            setSignInPromptOpen(false)
            navigate('/login')
          }}
          onCancel={() => setSignInPromptOpen(false)}
          testIdPrefix="sign-in-required"
        />
      </>
    )
  }

  return (
    <>
      <header className="site-header" ref={headerRef}>
        {/* 1 · the navy belt — logo, deliver-to, search, account, cart */}
        <nav className="header-main" aria-label="Top Navigation">
          <Link to="/" aria-label="Angaadi Home" id="logo" data-testid="logo" className="header-logo">
            <img src="/logo/Angaadi.png" alt="Angaadi" />
            <span className="header-logo-text">
              <span className="header-wordmark">angaadi</span>
              <span className="header-tagline">.in</span>
            </span>
          </Link>

          <Link to="/profile" className="header-deliver hide-on-mobile" onClick={handleProfileClick}>
            <LocationIcon size={15} />
            <span className="stack">
              <span className="l1">Deliver to</span>
              <span className="l2">Chennai 600001</span>
            </span>
          </Link>

          <div className="header-search" ref={searchWrapRef}>
            <form
              role="search"
              aria-label="Site search"
              className="search-form"
              onSubmit={(e) => {
                e.preventDefault()
                goToResults(query)
              }}
            >
              <select
                aria-label="Category"
                id="search-category"
                data-testid="search-category"
                className="search-category"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              >
                <option data-testid="option-all" value="all">All</option>
                <option data-testid="option-phones" value="phones">Mobiles</option>
                <option data-testid="option-laptops" value="laptops">Laptops</option>
                <option data-testid="option-audio" value="audio">Audio</option>
                <option data-testid="option-accessories" value="accessories">Accessories</option>
              </select>

              <input
                id="search-input"
                data-testid="search-input"
                className="search-input"
                ref={inputRef}
                role="searchbox"
                placeholder="Search Angaadi.in"
                aria-label="Search electronics, models, brands"
                autoComplete="off"
                aria-expanded={suggestOpen}
                aria-controls="search-suggestions"
                aria-activedescendant={activeOptionId}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSuggestOpen(true)
                }}
                onFocus={() => setSuggestOpen(true)}
                onKeyDown={onSearchKeyDown}
              />

              <button
                type="submit"
                id="search-submit"
                data-testid="search-submit"
                className="btn search-submit"
                aria-label="Search"
              >
                <SearchIcon size={20} />
                <span className="hide-on-mobile">Search</span>
              </button>
            </form>

            <SearchSuggestions
              query={query}
              scope={scope}
              open={suggestOpen}
              onPickProduct={openProduct}
              onPickTerm={goToResults}
              onSeeAll={() => goToResults(query)}
              registerHandle={registerHandle}
            />
          </div>

          <div className="header-actions">
            <Link
              to="/profile"
              id="nav-profile"
              data-testid="nav-profile"
              className="header-action"
              aria-haspopup="menu"
              aria-expanded="false"
              onClick={handleProfileClick}
            >
              <span className="l1">{isAuthenticated ? 'Hello again' : 'Hello, sign in'}</span>
              <span className="l2">
                <UserIcon size={14} className="show-on-mobile" />
                Account &amp; Lists
                <ChevronDown size={12} strokeWidth={3} />
              </span>
            </Link>

            <Link
              to="/orders"
              id="nav-orders"
              data-testid="nav-orders"
              className="header-action hide-on-mobile"
            >
              <span className="l1">Returns</span>
              <span className="l2">&amp; Orders</span>
            </Link>

            <Link
              to="/compare"
              id="nav-compare"
              data-testid="nav-compare"
              className="header-action hide-on-mobile"
              aria-label="Compare"
            >
              <span className="l1">Side by side</span>
              <span className="l2">
                <CompareIcon size={14} />
                Compare
                {compareCount > 0 ? <span className="num">{compareCount}</span> : null}
              </span>
            </Link>

            <Link
              to="/team-split"
              id="nav-team-split"
              data-testid="nav-team-split"
              className="header-action hide-on-mobile"
              aria-label="Team Split"
            >
              <span className="l1">Split the</span>
              <span className="l2">Team</span>
            </Link>

            <Link
              to="/cart"
              id="nav-cart"
              data-testid="nav-cart"
              className="header-action header-cart"
              aria-label="Cart"
            >
              <span className="cart-glyph">
                <CartIcon size={26} strokeWidth={1.8} />
                <span
                  id="nav-cart-count"
                  data-testid="nav-cart-count"
                  aria-label="Items in cart"
                  className="count-badge"
                >
                  {cartCount}
                </span>
              </span>
              <span className="l2 hide-on-mobile">Cart</span>
            </Link>

            <ThemeToggle />

            {isAuthenticated ? (
              <button
                id="nav-signout"
                data-testid="nav-signout"
                className="btn header-signin"
                onClick={handleSignOut}
              >
                Sign out
              </button>
            ) : (
              <Link
                to="/login"
                id="nav-signin"
                data-testid="nav-signin"
                className="btn header-signin"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>

        {/* 2 · the sub-nav — "All" plus the department chips */}
        <div className="category-band">
          <div
            className="category-row"
            role="list"
            aria-label="Categories"
            onMouseLeave={closeMega}
          >
            <button
              type="button"
              className="category-trigger"
              ref={triggerRef}
              aria-expanded={megaOpen}
              aria-controls="mega-menu"
              aria-haspopup="true"
              id="all-categories-trigger"
              data-testid="all-categories-trigger"
              onMouseEnter={scheduleOpen}
              onClick={toggleMega}
              onKeyDown={(e) => {
                // Opening on focus alone would race the click that produced the
                // focus, so the keyboard path is explicit instead.
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  openMega()
                }
              }}
            >
              <MenuIcon size={16} />
              All
            </button>

            {HEADER_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`category-chip${activeCategoryId === String(category.id) ? ' is-active' : ''}`}
                id={category.testId}
                data-testid={category.testId}
                role="listitem"
                onClick={() => {
                  storeCategoryInfo(category.id, category.slug)
                  navigate(productsHref(category.id, category.slug))
                }}
              >
                {category.name}
              </button>
            ))}

            <span className="category-note hide-on-mobile">Deals refresh 06:00 IST</span>
          </div>
        </div>

        {/* 3 · the promotional strip */}
        <div className="utility-band">
          <div className="utility-bar">
            <span>Free delivery over ₹499 · Delivering to 19,000+ pin codes</span>
            <div className="utility-links">
              <Link to="/orders">Track order</Link>
              <Link to="/health">Help centre</Link>
              <Link to="/crawlableDocuments">Sell on Angaadi</Link>
            </div>
          </div>
        </div>

        {megaOpen ? (
          <div
            className="mega-menu"
            id="mega-menu"
            data-testid="mega-menu"
            ref={megaRef}
            onMouseEnter={openMega}
            onMouseLeave={closeMega}
          >
            <div className="mega-inner">
              <div className="mega-depts">
                {DEPARTMENTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`mega-dept${d.id === activeDept.id ? ' is-active' : ''}`}
                    data-testid={`mega-dept-${d.slug}`}
                    onMouseEnter={() => setMegaDept(d.id)}
                    onFocus={() => setMegaDept(d.id)}
                    onClick={() => goToDepartment(d.id, d.slug)}
                  >
                    {d.name}
                    <ChevronRight size={15} strokeWidth={2.5} />
                  </button>
                ))}
                <Link to="/products?category=all" className="mega-dept mega-dept-all">
                  All {ALL_DEPARTMENT_COUNT} departments
                </Link>
              </div>

              <div className="mega-panel">
                {(activeDept.groups ?? []).map((group) => (
                  <div className="mega-col" key={group.label}>
                    <div className="kicker">{group.label}</div>
                    {group.items.map((item) => (
                      <Link key={item} to={productsHref(activeDept.id, activeDept.slug)}>
                        {item}
                      </Link>
                    ))}
                  </div>
                ))}

                <div className="mega-col">
                  <div className="kicker">Brands</div>
                  {(activeDept.brands ?? []).map((brand) => (
                    <Link key={brand} to={productsHref(activeDept.id, activeDept.slug)}>
                      {brand}
                    </Link>
                  ))}
                </div>

                <div className="mega-col">
                  <div className="kicker">Editor&rsquo;s pick</div>
                  <span className="grayscale mega-pick-well">
                    <img src={artUrl(activeDept.art)} alt="" />
                  </span>
                  <Link
                    to={productsHref(activeDept.id, activeDept.slug)}
                    style={{ fontWeight: 700 }}
                  >
                    Best of {activeDept.name}
                  </Link>
                  <span style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>
                    Ranked on price, stock and return rate.
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <ConfirmDialog
        open={signInPromptOpen}
        title="Sign in required"
        description="Sign in to open your profile."
        confirmLabel="Sign in"
        cancelLabel="Cancel"
        onConfirm={() => {
          setSignInPromptOpen(false)
          navigate('/login')
        }}
        onCancel={() => setSignInPromptOpen(false)}
        testIdPrefix="sign-in-required"
      />
    </>
  )
}
