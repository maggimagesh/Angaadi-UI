import { useNavigate } from 'react-router-dom'
import { signOut } from '../api/user'
import { useAuthStore } from '../store/auth'
import { useUIStore } from '../store/ui'
import { clearAuthTokenCookie } from '../utils/token'

/** Ends the session here and on the server, then opens the sign-in page. */
export function useSignOut() {
  const navigate = useNavigate()
  const logout = useAuthStore((s) => s.logout)
  const openSuccessWithDuration = useUIStore((s) => s.openSuccessWithDuration)

  return async () => {
    const redirectToLogin = () => navigate('/login', { replace: true })
    const finish = (message: string) => {
      try {
        localStorage.removeItem('jwt')
        sessionStorage.removeItem('jwt')
      } catch {
        // Storage may be unavailable; the session still ends.
      }
      logout()
      try {
        clearAuthTokenCookie()
      } catch {
        // Storage may be unavailable; the session still ends.
      }
      openSuccessWithDuration(message, 5000)
      redirectToLogin()
    }
    try {
      const result = await signOut()
      finish(
        result.success
          ? result.message || 'Signed out successfully'
          : result.error?.message || 'Signed out successfully',
      )
    } catch {
      finish('Signed out successfully')
    }
  }
}
