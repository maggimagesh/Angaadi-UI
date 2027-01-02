import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUIStore } from '../store/ui'
import { useAuthStore } from '../store/auth'
import { signIn } from '../api/user'
import { setAuthTokenCookie } from '../utils/token'

/** Everything the SignInModal screen does, without the markup, so each theme can draw it its own way. */
export function useSignInModal() {
  const navigate = useNavigate()
  const { signInModalOpen, signInModalCallback, closeSignInModal } = useUIStore()
  const { login } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(null), 5000)
      return () => clearTimeout(t)
    }
  }, [error])

  const handleSignIn = async () => {
    setError(null)
    const e = email.trim()
    const p = password.trim()

    if (!e || !p) {
      setError('Please enter both email and password')
      return
    }

    setIsLoading(true)
    try {
      const res = await signIn({ emailId: e, password: p })
      if (res.error) {
        setError(res.error.message || 'Invalid email or password')
        return
      }

      const signedInUser = res.user || {}
      const userId: string | undefined = signedInUser.userId || signedInUser.id || signedInUser._id
      const token: string | undefined = res.token || signedInUser.token || signedInUser.jwt || signedInUser.accessToken
      const firstName: string | undefined = signedInUser.firstName
      const lastName: string | undefined = signedInUser.lastName

      if (token) setAuthTokenCookie(token, 7)
      login({ emailId: e, userId, token, firstName, lastName })
      
      closeSignInModal()
      
      // Execute callback if provided (e.g., add to cart after login)
      if (signInModalCallback) {
        signInModalCallback()
      }
    } catch (error) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignUp = () => {
    closeSignInModal()
    navigate('/auth')
  }

  return {
    signInModalOpen,
    closeSignInModal,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    error,
    isLoading,
    handleSignIn,
    handleSignUp,
  }
}
