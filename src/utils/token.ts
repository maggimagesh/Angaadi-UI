import { supabase } from '../lib/supabase'

const COOKIE_NAME = 'auth_token'

export function setAuthTokenCookie(token: string, maxAgeDays: number = 7) {
  try {
    const maxAge = maxAgeDays * 24 * 60 * 60
    // Secure keeps the token off plain-HTTP requests; skipped on http://localhost.
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`
  } catch {}
}

export function getAuthTokenCookie(): string | null {
  try {
    const cookies = document.cookie.split(';').map(c => c.trim())
    for (const c of cookies) {
      if (c.startsWith(`${COOKIE_NAME}=`)) {
        return decodeURIComponent(c.substring(COOKIE_NAME.length + 1))
      }
    }
    return null
  } catch {
    return null
  }
}

export function clearAuthTokenCookie() {
  try {
    document.cookie = `${COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`
  } catch {}
}

// Get the current authentication token (Supabase session or cookie fallback)
export async function getCurrentAuthToken(): Promise<string | null> {
  try {
    // Get cookie token first
    const cookieToken = getAuthTokenCookie()
    
    // Try to get Supabase session token
    const { data: { session }, error } = await supabase.auth.getSession()
    
    // Check if Supabase session exists and is not expired
    const supabaseToken = (!error && session?.access_token && session.expires_at && new Date(session.expires_at * 1000) > new Date()) 
      ? session.access_token 
      : null
    
    // Prioritize cookie token for traditional email/password auth
    // Only use Supabase token if no cookie token exists
    if (cookieToken) {
      return cookieToken
    }
    
    if (supabaseToken) {
      return supabaseToken
    }
    
    return null
  } catch {
    // Fallback to cookie token if Supabase fails
    return getAuthTokenCookie()
  }
}



/** JSON request headers, with the signed-in user's bearer token when there is one. */
export function authJsonHeaders(): Record<string, string> {
  const token = getAuthTokenCookie()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}
