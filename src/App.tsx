import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import { Header } from './components/Header'
import { CookieBanner } from './components/CookieBanner'
import { APP_ROUTES } from './routes'
import { ErrorBoundary } from './components/ErrorBoundary'

import { SuccessModal } from './components/SuccessModal'
import { DocModal } from './components/DocModal'
import { SignInModal } from './components/SignInModal'
import ForgotPasswordModal from './components/ForgotPasswordModal'
import { WelcomeModal } from './components/WelcomeModal'
import { clearLegacyPasswordStorage, auditStorageSecurity } from './utils/security'
import { useTheme } from './theme/useTheme'

/* A theme with its own screens, its own styles and a 3D engine: nobody else downloads it. */
const Daybreak = lazy(() => import('./daybreak/App'))

export default function App() {
  const { theme } = useTheme()
  // SECURITY: Clear any legacy password storage on app initialization
  useEffect(() => {
    clearLegacyPasswordStorage()

    // Run security audit in development mode
    if (import.meta.env.DEV) {
      auditStorageSecurity()
    }
  }, [])

  return (
    <div className="app-shell">
      <BrowserRouter>
        {theme === 'macos-daybreak' ? (
          <Suspense fallback={<div className="theme-boot" role="status" aria-label="Loading the shop" />}>
            <Daybreak />
          </Suspense>
        ) : (
          <>
            <Header />
            <Routes key={theme}>
              {/* One <Route> per entry in src/routes.tsx — the same table
              /playground enumerates, so the two can never drift apart. */}
              {APP_ROUTES.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<ErrorBoundary key={route.path}>{route.element}</ErrorBoundary>}
                />
              ))}
            </Routes>
            <SuccessModal />
            <DocModal />
            <SignInModal />
            <ForgotPasswordModal />
            <WelcomeModal />
            <CookieBanner />
          </>
        )}
      </BrowserRouter>
    </div>
  )
}
