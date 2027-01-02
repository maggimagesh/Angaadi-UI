import { useState, useEffect } from 'react'
import { useUIStore } from '../store/ui'

/** Everything the CookieBanner screen does, without the markup, so each theme can draw it its own way. */
export function useCookieBanner() {
  const [showBanner, setShowBanner] = useState(false)
  const [showManage, setShowManage] = useState(false)
  const [optionalCookies, setOptionalCookies] = useState(true)
  const cookieBannerShown = useUIStore((state) => state.cookieBannerShown)
  const setCookieBannerShown = useUIStore((state) => state.setCookieBannerShown)

  function setCookie(name: string, value: string, days: number) {
    try {
      const maxAge = days * 24 * 60 * 60
      const cookieValue = encodeURIComponent(value)
      const cookie = `${name}=${cookieValue}; path=/; max-age=${maxAge}; SameSite=Lax; Secure`
      document.cookie = cookie
    } catch (e) {
      // ignore
    }
  }

  useEffect(() => {
    // Check if user has already accepted cookies
    if (!cookieBannerShown) {
      // Simulate network idle by waiting for window load + delay
      const handleLoad = () => {
        setTimeout(() => {
          setShowBanner(true)
        }, 1500) // 1.5s delay after load
      }

      if (document.readyState === 'complete') {
        handleLoad()
      } else {
        window.addEventListener('load', handleLoad)
        return () => window.removeEventListener('load', handleLoad)
      }
    }
  }, [cookieBannerShown])

  const handleAccept = () => {
    setCookieBannerShown(true)
    const prefs = { mandatory: true, optional: optionalCookies, acceptedAt: new Date().toISOString() }
    setCookie('cookie-preferences', JSON.stringify(prefs), 365)
    setShowBanner(false)
  }

  const handleManageOk = () => {
    setCookieBannerShown(true)
    const prefs = { mandatory: true, optional: optionalCookies, acceptedAt: new Date().toISOString() }
    setCookie('cookie-preferences', JSON.stringify(prefs), 365)
    setShowBanner(false)
    setShowManage(false)
  }

  return {
    showBanner,
    showManage,
    setShowManage,
    optionalCookies,
    setOptionalCookies,
    handleAccept,
    handleManageOk,
  }
}
