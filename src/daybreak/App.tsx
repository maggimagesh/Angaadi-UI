/**
 * macOS Daybreak: a whole shop front, loaded only when the theme is chosen.
 *
 * It shares hooks, stores and API clients with the other themes and draws every
 * screen itself. The playground fixtures are the exception: their DOM is what
 * people test against, so those routes render as they are and fixtures.css
 * dresses them.
 */
import { useEffect, type ReactElement } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { APP_ROUTES } from '../routes'
import { Auth, Callback } from './Account'
import { scene } from './art'
import { Bar } from './Bar'
import { Cart, Checkout, Confirmation } from './Basket'
import {
  Contact,
  Emi,
  Health,
  Missing,
  OurStory,
  Returns,
  ServiceDesk,
  TrackOrder,
  TradeIn,
  WorkWithUs,
} from './Counter'
import './daybreak.css'
import './fixtures.css'
import Home from './Home'
import { Layers } from './Layers'
import { Compare, Wishlist } from './Lists'
import { OrderDetails, Orders } from './Orders'
import Playground from './Playground'
import Product from './Product'
import Profile from './Profile'
import Shop from './Shop'

const PAGES: Record<string, ReactElement> = {
  '/': <Home />,
  '/slow-loading': <Home />,
  '/auth': <Auth />,
  '/login': <Auth />,
  '/oauth-callback': <Callback />,
  '/profile': <Profile />,
  '/products': <Shop />,
  '/product/:categoryId/:productId': <Product />,
  '/cart': <Cart />,
  '/checkout': <Checkout />,
  '/checkout/confirmation': <Confirmation />,
  '/orders': <Orders />,
  '/orders/:orderId': <OrderDetails />,
  '/wishlist': <Wishlist />,
  '/compare': <Compare />,
  '/playground': <Playground />,
  '/track-order': <TrackOrder />,
  '/trade-in': <TradeIn />,
  '/emi': <Emi />,
  '/service-desk': <ServiceDesk />,
  '/our-story': <OurStory />,
  '/work-with-us': <WorkWithUs />,
  '/contact': <Contact />,
  '/returns': <Returns />,
  '/health': <Health />,
}

/* The two pictures the stylesheet uses. A browser fetches them only where they show. */
const PICTURES = `:root{--pic-lineup:url("${scene('hero-lineup')}");--pic-dawn:url("${scene('signin-dawn')}")}`

export default function DaybreakApp() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <>
      <style>{PICTURES}</style>
      <Bar />
      <Routes>
        {APP_ROUTES.map((r) => (
          <Route
            key={r.path}
            path={r.path}
            element={<ErrorBoundary key={r.path}>{PAGES[r.path] ?? r.element}</ErrorBoundary>}
          />
        ))}
        <Route path="*" element={<Missing />} />
      </Routes>
      <Layers />
    </>
  )
}
