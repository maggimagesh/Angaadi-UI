import type { MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DEPARTMENTS, productsHref } from '../data/catalog'
import { useAuthStore } from '../store/auth'
import { useUIStore } from '../store/ui'
import { authRedirectState, loginPathWithRedirect, rememberAuthRedirect } from '../utils/authRedirect'

const COUNTER = [
  ['/track-order', 'Track my order', 'footer-track-order'],
  ['/trade-in', 'Trade in your old phone', 'footer-trade-in'],
  ['/emi', 'EMI explained', 'footer-emi'],
  ['/service-desk', 'Service desk', 'footer-service-desk'],
]
const ANGAADI = [
  ['/our-story', 'Our story', 'footer-our-story'],
  ['/work-with-us', 'Work with us', 'footer-work-with-us'],
  ['/contact', 'Contact', 'footer-contact'],
  ['/returns', 'Returns, plainly', 'footer-returns'],
]

export function Foot() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const toast = useUIStore((s) => s.openSuccessWithDuration)

  const openProfile = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isAuthenticated) return
    event.preventDefault()
    rememberAuthRedirect('/profile')
    toast('Sign in first, and your profile opens right after.', 3500)
    navigate(loginPathWithRedirect('/profile'), { state: authRedirectState('/profile') })
  }
  // Pages scroll on <body>, not on the window.
  const top = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })

  const column = (title: string, links: string[][]) => (
    <nav className="db-c3 db-foot-col" aria-label={title}>
      <h3>{title}</h3>
      {links.map(([to, label, testId]) => (
        <Link key={to} className="db-m" to={to} data-testid={testId}>
          {label}
        </Link>
      ))}
    </nav>
  )

  return (
    <div className="db">
      <footer className="db-wrap" id="site-footer" data-testid="site-footer">
        <div className="db-g">
          <p className="db-d">Good gadgets. Honest prices. No drama.</p>
          {column('Shelves', [
            ...DEPARTMENTS.slice(0, 6).map((d) => [productsHref(d.id, d.slug), d.chip ?? d.name]),
            ['/products?category=all', 'All shelves'],
          ])}
          {column('At the counter', COUNTER)}
          {column('The Angaadi', ANGAADI)}
          <nav className="db-c3 db-foot-col" aria-label="Your account">
            <h3>Your account</h3>
            <Link className="db-m" to="/login">
              Sign in
            </Link>
            <Link className="db-m" to="/profile" onClick={openProfile}>
              Profile and fit
            </Link>
            <Link className="db-m" to="/orders">
              Your orders
            </Link>
            <Link className="db-m" to="/wishlist">
              Wishlist
            </Link>
            <Link className="db-m" to="/cart">
              Basket
            </Link>
            <Link className="db-m" to="/compare">
              Compare
            </Link>
            <Link className="db-m" to="/playground" id="footer-playground" data-testid="footer-playground">
              Playground
            </Link>
          </nav>
        </div>
        <div className="db-fine db-stack">
          <p>
            EMI from 3 to 24 months on major cards. Free delivery on orders over ₹499, otherwise ₹49, shown
            before you pay. All prices include GST, and the invoice carries the serial number. Counter hours
            are Monday to Saturday 9:30 am to 9:30 pm and Sunday 10 am to 2 pm IST.
          </p>
          <div className="db-row db-between">
            <p>
              © {new Date().getFullYear()} Angaadi, Chennai.{' '}
              <Link to="/health" style={{ display: 'inline' }}>
                System status
              </Link>
            </p>
            <button
              type="button"
              className="db-chip"
              id="footer-back-to-top"
              data-testid="footer-back-to-top"
              onClick={top}
            >
              Back to top
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
