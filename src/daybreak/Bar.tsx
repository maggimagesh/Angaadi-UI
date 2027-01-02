import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { DEPARTMENTS, HEADER_CATEGORIES, productsHref } from '../data/catalog'
import { useSignOut } from '../hooks/useSignOut'
import { useAuthStore } from '../store/auth'
import { useCartStore } from '../store/cart'
import { useCompareStore } from '../store/compare'
import { APPEARANCE_LABELS, APPEARANCES, THEME_DESCRIPTIONS, THEME_LABELS, THEMES } from '../theme/theme'
import { useTheme } from '../theme/useTheme'
import { storeCategoryInfo } from '../utils/categoryStorage'
import { artUrl } from './art'
import { useMotion } from './motion'
import { Search } from './Search'
import { db, tid } from './names'
import { BtnLink, Check, Confirm, Icon, Seg, Sheet } from './ui'

type Layer = 'search' | 'menu' | 'looks' | 'signin' | null

function Appearance({ onClose }: { onClose: () => void }) {
  const { theme, appearance, scheme, setTheme, setAppearance } = useTheme()
  const motion = useMotion()
  return (
    <Sheet title="Appearance" onClose={onClose} size="tr" id="theme-panel">
      <div className={db('f')}>
        <span>Mode</span>
        <Seg
          full
          label="Mode"
          prefix="appearance-option"
          options={APPEARANCES.map((a) => [a, APPEARANCE_LABELS[a]] as const)}
          value={appearance}
          onPick={setAppearance}
        />
        {appearance === 'system' ? (
          <p className={db('m')} aria-live="polite">
            Following your device, currently {scheme}.
          </p>
        ) : null}
      </div>
      <fieldset className={db('f')}>
        <legend className={db('b')} style={{ marginBottom: 8 }}>
          Theme
        </legend>
        {THEMES.map((t) => (
          <label key={t} className={db('pick')} data-testid={`theme-option-${t}`}>
            <span className={db('ck')}>
              <input
                type="radio"
                name="daybreak-theme"
                value={t}
                checked={theme === t}
                onChange={() => setTheme(t)}
              />
            </span>
            <span>
              <b className={db('b')}>{THEME_LABELS[t]}</b>
              <br />
              <span className={db('m')}>{THEME_DESCRIPTIONS[t]}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <Check
        sw
        {...tid('daybreak-motion')}
        checked={motion.on}
        onChange={(e) => motion.set(e.target.checked)}
      >
        Scroll animation
      </Check>
    </Sheet>
  )
}

function Menu({
  onClose,
  onProfile,
}: {
  onClose: () => void
  onProfile: (e: MouseEvent<HTMLAnchorElement>) => void
}) {
  const compareCount = useCompareStore((s) => s.items.length)
  const signedIn = useAuthStore((s) => s.isAuthenticated)
  const signOut = useSignOut()
  return (
    <Sheet title="All departments" onClose={onClose} size="w top" id="mega-menu">
      <div className={`${db('cards')} ${db('depts')}`}>
        {DEPARTMENTS.map((d) => (
          <Link
            key={d.id}
            className={db('hit')}
            to={productsHref(d.id, d.slug)}
            data-testid={`mega-dept-${d.slug}`}
            onClick={() => storeCategoryInfo(d.id, d.slug)}
          >
            <img src={artUrl({ categoryId: d.id, seed: 'a' })} alt="" />
            <span className={db('b')}>{d.name}</span>
          </Link>
        ))}
      </div>
      <div className={db('row')}>
        <BtnLink to="/orders" {...tid('nav-orders')}>
          Your orders
        </BtnLink>
        <BtnLink to="/wishlist">Wishlist</BtnLink>
        <BtnLink to="/compare" {...tid('nav-compare')}>
          Compare{compareCount > 0 ? ` (${compareCount})` : ''}
        </BtnLink>
        <BtnLink to="/profile" onClick={onProfile}>
          Profile
        </BtnLink>
        <BtnLink to="/trade-in">Trade in a phone</BtnLink>
        <BtnLink to="/service-desk">Service desk</BtnLink>
        <BtnLink to="/team-split" {...tid('nav-team-split')}>
          Team Split
        </BtnLink>
        <BtnLink to="/playground">Playground</BtnLink>
        {signedIn ? (
          <button
            type="button"
            className={db('btn')}
            onClick={() => {
              onClose()
              void signOut()
            }}
          >
            Sign out
          </button>
        ) : (
          <BtnLink to="/login">Sign in</BtnLink>
        )}
      </div>
    </Sheet>
  )
}

export function Bar() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [params] = useSearchParams()
  const signedIn = useAuthStore((s) => s.isAuthenticated)
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.qty, 0))
  const signOut = useSignOut()
  const [layer, setLayer] = useState<Layer>(null)
  const close = useCallback(() => setLayer(null), [])
  const bar = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    // Sticky parts of the playground pages measure themselves against this.
    document.documentElement.style.setProperty('--header-h', `${bar.current?.offsetHeight ?? 60}px`)
  }, [])
  useEffect(close, [pathname, search, close])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      setLayer('search')
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const profile = (e: MouseEvent<HTMLAnchorElement>) => {
    if (signedIn) return
    e.preventDefault()
    setLayer('signin')
  }
  const at = (path: string) => (pathname === path ? ('page' as const) : undefined)
  const badge = (id: string) => (
    // Remounting on change replays the little jump.
    <span
      key={count}
      className={db(`count num${count ? ' pop' : ''}`)}
      {...tid(id)}
      aria-label="Items in basket"
    >
      {count}
    </span>
  )

  return (
    <div className="db">
      <header className={db('bar')} ref={bar}>
        <Link to="/" className={db('logo')} aria-label="Angaadi, home" {...tid('logo')}>
          angaadi
        </Link>
        <nav aria-label="Departments" data-testid="category-strip">
          {HEADER_CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={productsHref(c.id, c.slug)}
              {...tid(c.testId)}
              aria-current={
                pathname === '/products' && params.get('categoryId') === String(c.id) ? 'page' : undefined
              }
              onClick={() => storeCategoryInfo(c.id, c.slug)}
            >
              {c.name}
            </Link>
          ))}
          <button
            type="button"
            aria-haspopup="dialog"
            {...tid('all-categories-trigger')}
            onClick={() => setLayer('menu')}
          >
            More
          </button>
        </nav>
        <button
          type="button"
          className={db('ico')}
          aria-label="Search"
          title="Search (Ctrl or ⌘ K)"
          aria-haspopup="dialog"
          {...tid('search-toggle')}
          onClick={() => setLayer('search')}
        >
          <Icon n="search" />
        </button>
        <button
          type="button"
          className={db('ico')}
          aria-label="Appearance"
          title="Appearance"
          aria-haspopup="dialog"
          {...tid('theme-toggle')}
          onClick={() => setLayer('looks')}
        >
          <Icon n="sliders" />
        </button>
        <Link
          to="/profile"
          className={db('ico acct')}
          aria-label="Account"
          {...tid('nav-profile')}
          onClick={profile}
        >
          <Icon n="user" />
        </Link>
        {signedIn ? (
          <button
            type="button"
            className={db('signin acct')}
            {...tid('nav-signout')}
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        ) : (
          <Link to="/login" className={db('signin acct')} {...tid('nav-signin')}>
            Sign in
          </Link>
        )}
        <Link
          to="/cart"
          className={db('cartlink')}
          aria-label={`Basket, ${count} items`}
          {...tid('nav-cart')}
        >
          <Icon n="bag" />
          {badge('nav-cart-count')}
        </Link>
      </header>

      <nav className={db('dock')} aria-label="Primary" data-testid="mobile-tabbar">
        <Link to="/" aria-label="Home" aria-current={at('/')} data-testid="tab-home">
          <Icon n="home" />
        </Link>
        <button
          type="button"
          aria-label="Menu"
          aria-haspopup="dialog"
          data-testid="tab-menu"
          onClick={() => setLayer('menu')}
        >
          <Icon n="grid" />
        </button>
        <button type="button" aria-label="Search" aria-haspopup="dialog" onClick={() => setLayer('search')}>
          <Icon n="search" />
        </button>
        <Link to="/wishlist" aria-label="Wishlist" aria-current={at('/wishlist')}>
          <Icon n="heart" />
        </Link>
        <Link
          to="/profile"
          aria-label="Account"
          aria-current={at('/profile')}
          data-testid="tab-profile"
          onClick={profile}
        >
          <Icon n="user" />
        </Link>
        <Link
          to="/cart"
          aria-label={`Basket, ${count} items`}
          aria-current={at('/cart')}
          data-testid="tab-cart"
        >
          <Icon n="bag" />
          {badge('tab-cart-count')}
        </Link>
      </nav>

      {layer === 'search' ? <Search onClose={close} /> : null}
      {layer === 'menu' ? <Menu onClose={close} onProfile={profile} /> : null}
      {layer === 'looks' ? <Appearance onClose={close} /> : null}
      <Confirm
        open={layer === 'signin'}
        prefix="sign-in-required"
        title="Sign in first"
        body="Your profile lives on your account."
        yes="Sign in"
        no="Not now"
        onYes={() => navigate('/login')}
        onNo={close}
      />
    </div>
  )
}
