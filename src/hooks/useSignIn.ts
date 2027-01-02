import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useUIStore } from '../store/ui'
import { signIn } from '../api/user'
import { setAuthTokenCookie } from '../utils/token'
import { useAuthStore } from '../store/auth'
import { clearAuthRedirect, getAuthRedirect, rememberAuthRedirect } from '../utils/authRedirect'
import { supabase } from '../lib/supabase'

/** Everything the SignInPanel screen does, without the markup, so each theme can draw it its own way. */
export function useSignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const openSuccessWithDuration = useUIStore(s => s.openSuccessWithDuration)
  const openForgotPassword = useUIStore(s => s.openForgotPassword)
  const login = useAuthStore(s => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emailError, setEmailError] = useState(false)
  const [passwordError, setPasswordError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  const REMEMBER_KEY = 'login.remember'
  const REMEMBER_EMAIL_KEY = 'login.email'
  useEffect(() => {
    if (error) {
      const t = setTimeout(() => {
        setError(null)
        setEmailError(false)
        setPasswordError(false)
        const statusEl = document.getElementById('login-status')
        if (statusEl) statusEl.textContent = ''
      }, 5000)
      return () => clearTimeout(t)
    }
  }, [error])

  // Load remembered email only (never store passwords)
  useEffect(() => {
    try {
      // SECURITY: Clean up any old password data that might exist
      localStorage.removeItem('login.password')
      
      const rem = localStorage.getItem(REMEMBER_KEY) === 'true'
      if (rem) {
        setEmail(localStorage.getItem(REMEMBER_EMAIL_KEY) || '')
        setRemember(true)
      }
    } catch {}
  }, [])

  // Persist or clear remembered email only (SECURITY: never store passwords)
  useEffect(() => {
    try {
      if (remember && email) {
        localStorage.setItem(REMEMBER_KEY, 'true')
        localStorage.setItem(REMEMBER_EMAIL_KEY, email)
      } else {
        localStorage.removeItem(REMEMBER_KEY)
        localStorage.removeItem(REMEMBER_EMAIL_KEY)
      }
    } catch {}
  }, [remember, email])

  const completeSignInNavigation = () => {
    const redirectTo = getAuthRedirect(location.search, location.state)
    clearAuthRedirect()
    openSuccessWithDuration(
      redirectTo === '/profile' ? 'Signed in. Opening Profile & fit.' : 'Login successful',
      2000
    )
    setTimeout(() => {
      navigate(redirectTo, { replace: true })
    }, 2100)
  }

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true)
    setError(null)
    const redirectTo = getAuthRedirect(location.search, location.state)
    rememberAuthRedirect(redirectTo)
    
    try {
      // Try popup first, fallback to redirect if blocked
      const popup = window.open(
        '',
        'google-auth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      )
      
      if (!popup) {
        // Popup blocked, use redirect approach
        console.log('Popup blocked, using redirect approach')
        const redirectUrl = `${window.location.origin}/oauth-callback`
        console.log('OAuth redirect URL (fallback):', redirectUrl)
        
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: redirectUrl
          }
        })
        
        if (error) {
          throw error
        }
        
        if (data.url) {
          window.location.href = data.url
        }
        return
      }
      
      // Get OAuth URL for popup
      const redirectUrl = `${window.location.origin}/oauth-callback`
      console.log('OAuth redirect URL:', redirectUrl)
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true
        }
      })
      
      if (error) {
        popup.close()
        throw error
      }
      
      if (data.url) {
        // Navigate popup to OAuth URL
        popup.location.href = data.url
        
        // Set up message listener
        const messageListener = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return
          
          console.log('Received message:', event.data)
          
          if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
            // Force close popup with multiple methods
            try {
              popup.close()
              // Additional attempts to ensure popup closes
              setTimeout(() => {
                if (!popup.closed) {
                  console.log('Popup still open, forcing close')
                  popup.close()
                  // Try to navigate popup to blank page
                  try {
                    popup.location.href = 'about:blank'
                  } catch (e) {
                    console.log('Could not navigate popup:', e)
                  }
                }
              }, 100)
            } catch (e) {
              console.log('Error closing popup from parent:', e)
            }
            
            window.removeEventListener('message', messageListener)
            setIsGoogleLoading(false)
            
            // Handle the authentication directly in the parent window
            const userData = event.data.user
            if (userData) {
              console.log('Logging in user:', userData)
              login(userData)
              completeSignInNavigation()
            } else {
              console.log('No user data, redirecting to callback')
              window.location.href = '/oauth-callback'
            }
          } else if (event.data.type === 'GOOGLE_AUTH_ERROR') {
            // Force close popup with multiple methods
            try {
              popup.close()
              // Additional attempts to ensure popup closes
              setTimeout(() => {
                if (!popup.closed) {
                  console.log('Popup still open (error), forcing close')
                  popup.close()
                  // Try to navigate popup to blank page
                  try {
                    popup.location.href = 'about:blank'
                  } catch (e) {
                    console.log('Could not navigate popup (error):', e)
                  }
                }
              }, 100)
            } catch (e) {
              console.log('Error closing popup from parent (error):', e)
            }
            
            window.removeEventListener('message', messageListener)
            setIsGoogleLoading(false)
            setError(event.data.error || 'Google authentication failed')
          }
        }
        
        // Set up popup monitoring with more aggressive checking
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed)
            clearTimeout(timeout)
            window.removeEventListener('message', messageListener)
            setIsGoogleLoading(false)
            
            // Check if we have a session after popup closes
            supabase.auth.getSession().then(({ data: { session } }) => {
              if (session) {
                console.log('Session found after popup closed, redirecting to callback')
                window.location.href = '/oauth-callback'
              } else {
                console.log('No session found after popup closed')
              }
            })
          } else {
            // Additional check: if popup is still open after 30 seconds, try to close it
            const popupAge = Date.now() - popupStartTime
            if (popupAge > 30000) { // 30 seconds
              console.log('Popup has been open too long, attempting to close')
              try {
                popup.close()
                // If still open, try to navigate to blank page
                setTimeout(() => {
                  if (!popup.closed) {
                    try {
                      popup.location.href = 'about:blank'
                    } catch (e) {
                      console.log('Could not navigate popup to blank page:', e)
                    }
                  }
                }, 100)
              } catch (e) {
                console.log('Could not close old popup:', e)
              }
            }
          }
        }, 1000)
        
        const popupStartTime = Date.now()
        
        // Set timeout
        const timeout = setTimeout(() => {
          if (!popup.closed) {
            popup.close()
            clearInterval(checkClosed)
            window.removeEventListener('message', messageListener)
            setIsGoogleLoading(false)
            setError('Authentication timed out. Please try again.')
          }
        }, 300000) // 5 minutes
        
        window.addEventListener('message', messageListener)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed')
      setIsGoogleLoading(false)
    }
  }

  const demos = [
    { email: 'standard.user@demo.in', password: 'Password123!' },
    { email: 'locked.user@demo.in', password: 'Password123!' },
    { email: 'problem.user@demo.in', password: 'Password123!' },
  ]
  const submitSignIn = () => {
    setError(null)
    setEmailError(false)
    setPasswordError(false)
    const statusEl = document.getElementById('login-status')
    const e = email.trim()
    const p = password.trim()

    if (!e && !p) {
      setEmailError(true)
      setPasswordError(true)
      setError('Enter email id and password')
      if (statusEl) statusEl.textContent = 'Enter email id and password'
      return
    }
    if (!e) {
      setEmailError(true)
      setError('Enter email id')
      if (statusEl) statusEl.textContent = 'Enter email id'
      return
    }
    if (!p) {
      setPasswordError(true)
      setError('Enter password')
      if (statusEl) statusEl.textContent = 'Enter password'
      return
    }

    ;(async () => {
      setIsLoading(true);
      try {
        const res = await signIn({ emailId: e, password: p })
        if (res.error) {
          setPasswordError(true)
          setError(res.error.message || 'Invalid email or password')
          if (statusEl) statusEl.textContent = res.error.message || 'Invalid email or password'
          return
        }
        if (statusEl) statusEl.textContent = ''
        const signedInUser = res.user || {}
        const userId: string | undefined = signedInUser.userId || signedInUser.id || signedInUser._id
        const token: string | undefined = res.token || signedInUser.token || signedInUser.jwt || signedInUser.accessToken
        const firstName: string | undefined = signedInUser.firstName
        const lastName: string | undefined = signedInUser.lastName
        if (token) setAuthTokenCookie(token, 7)
        login({ emailId: e, userId, token, firstName, lastName })
        completeSignInNavigation()
      } catch (error) {
        setError('An unexpected error occurred. Please try again.')
        if (statusEl) statusEl.textContent = 'An unexpected error occurred. Please try again.'
      } finally {
        setIsLoading(false);
      }
    })()
  }

  return {
    openForgotPassword,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    remember,
    setRemember,
    error,
    setError,
    emailError,
    setEmailError,
    passwordError,
    setPasswordError,
    isLoading,
    isGoogleLoading,
    handleGoogleSignIn,
    demos,
    submitSignIn,
  }
}
