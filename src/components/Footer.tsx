import { lazy, Suspense, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DEPARTMENTS, productsHref } from '../data/catalog'
import { useAuthStore } from '../store/auth'
import { useUIStore } from '../store/ui'
import { useTheme } from '../theme/useTheme'
import { authRedirectState, loginPathWithRedirect, rememberAuthRedirect } from '../utils/authRedirect'

/* Playground pages place the footer themselves, so Daybreak swaps its own in here. */
const DaybreakFoot = lazy(() => import('../daybreak/Foot').then((m) => ({ default: m.Foot })))

/**
 * Site footer. The link columns are the same in every theme — SHELVES,
 * AT THE COUNTER and THE ANGAADI — so the help pages are reachable from
 * anywhere; each theme dresses the structure in its own chrome (Tahoe
 * Glass: an inset teal kolam panel; the others keep their base bands).
 * No hostnames, no localhost: the fine print is the shop's promises.
 */
function SharedFooter() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const openSuccessWithDuration = useUIStore((s) => s.openSuccessWithDuration)

  const handleProfileFitClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isAuthenticated) {
      openSuccessWithDuration('Opening Profile & fit.', 1800)
      return
    }
    event.preventDefault()
    rememberAuthRedirect('/profile')
    openSuccessWithDuration('Please sign in to continue to Profile & fit.', 3500)
    navigate(loginPathWithRedirect('/profile'), {
      state: authRedirectState('/profile'),
    })
  }

  const backToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <footer className="site-footer" id="site-footer" data-testid="site-footer">
      <button
        type="button"
        className="footer-top"
        id="footer-back-to-top"
        data-testid="footer-back-to-top"
        onClick={backToTop}
      >
        Back to top
      </button>

      <div className="footer-links">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="footer-brand">
              angaadi<span className="footer-brand-dot" aria-hidden="true">.</span>
            </div>
            <div className="footer-tagline">Good gadgets. Honest prices. No drama.</div>
            <p className="footer-blurb">
              Electronics retail, Chennai. A demo shop built for automation
              testing — every price, stock count and promise on the card.
            </p>
            <p className="footer-hours">
              <span>At the counter</span>
              Mon–Sat · 9:30 am – 9:30 pm IST
              <br />
              Sunday · 10 am – 2 pm IST
            </p>
          </div>

          <nav className="footer-col" aria-label="Shelves">
            <div className="footer-col-title">Shelves</div>
            {DEPARTMENTS.slice(0, 5).map((d) => (
              <Link key={d.slug} to={productsHref(d.id, d.slug)}>
                {d.chip ?? d.name}
              </Link>
            ))}
            <Link to="/products?category=all">All shelves</Link>
          </nav>

          <nav className="footer-col" aria-label="At the counter">
            <div className="footer-col-title">At the counter</div>
            <Link to="/track-order" data-testid="footer-track-order">Track my order</Link>
            <Link to="/trade-in" data-testid="footer-trade-in">Trade in your old phone</Link>
            <Link to="/emi" data-testid="footer-emi">EMI explained</Link>
            <Link to="/service-desk" data-testid="footer-service-desk">Service desk</Link>
          </nav>

          <nav className="footer-col" aria-label="The Angaadi">
            <div className="footer-col-title">The Angaadi</div>
            <Link to="/our-story" data-testid="footer-our-story">Our story</Link>
            <Link to="/work-with-us" data-testid="footer-work-with-us">Work with us</Link>
            <Link to="/contact" data-testid="footer-contact">Contact</Link>
            <Link to="/returns" data-testid="footer-returns">Returns, plainly</Link>
          </nav>

          <nav className="footer-col" aria-label="Your account">
            <div className="footer-col-title">Your account</div>
            <Link to="/login">Sign in</Link>
            <Link to="/profile" onClick={handleProfileFitClick}>Profile &amp; fit</Link>
            <Link to="/orders">Your orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Basket</Link>
            <Link to="/playground" id="footer-playground" data-testid="footer-playground">
              Playground
            </Link>
          </nav>
        </div>

        <p className="footer-fineprint">
          EMI from 3 to 24 months on major cards; no-cost EMI keeps the shelf
          price the same. Free delivery on orders over ₹499, otherwise ₹49 —
          shown before you pay, never after. Battery and charger in the box
          unless the card says otherwise. All prices include GST; the invoice
          carries the serial number.
        </p>
      </div>

      <div className="footer-base">
        <span className="footer-brand">
          angaadi<span className="footer-brand-dot" aria-hidden="true">.</span>
        </span>
        <Link to="/contact" className="footer-locale">
          English
        </Link>
        <Link to="/emi" className="footer-locale">
          ₹ INR — India
        </Link>
      </div>

      <div className="footer-legal">
        <div className="footer-fine">
          <Link to="/contact">Privacy</Link>
          <Link to="/our-story">Terms</Link>
          <Link to="/returns">Returns</Link>
          <Link to="/service-desk">Warranty</Link>
          <Link to="/health">System status</Link>
        </div>
        <div className="footer-copy">
          © {new Date().getFullYear()} Angaadi · Made in Chennai · India · ₹
        </div>
      </div>
    </footer>
  )
}

export function Footer() {
  const { theme } = useTheme()
  return theme === 'macos-daybreak' ? (
    <Suspense fallback={null}>
      <DaybreakFoot />
    </Suspense>
  ) : (
    <SharedFooter />
  )
}

export default Footer
