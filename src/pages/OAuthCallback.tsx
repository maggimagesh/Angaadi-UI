import LoadingSpinner from '../components/LoadingSpinner'
import { useOAuthCallback } from '../hooks/useOAuthCallback'

export default function OAuthCallback() {
  const { status, error, redirectTargetLabel } = useOAuthCallback()


  if (status === 'loading') {
    return (
      <main className="app-main">
        <section className="container p-6" style={{ textAlign: 'center' }}>
          <div className="card" style={{ maxWidth: 400, margin: '50px auto', padding: 40 }}>
            <LoadingSpinner size="large" text="Completing sign-in..." />
            <p className="mt-4" style={{ color: 'var(--color-muted)' }}>
              Please wait while we complete your authentication...
            </p>
          </div>
        </section>
      </main>
    )
  }

  if (status === 'success') {
    return (
      <main className="app-main">
        <section className="container p-6" style={{ textAlign: 'center' }}>
          <div className="card" style={{ maxWidth: 400, margin: '50px auto', padding: 40 }}>
            <div style={{ color: 'var(--color-success)', fontSize: '2rem', marginBottom: 16 }}>
              ✓
            </div>
            <h2 style={{ color: 'var(--color-success)', marginBottom: 16 }}>
              Sign-in Successful!
            </h2>
            <p style={{ color: 'var(--color-muted)' }}>
              {window.opener ? 'Closing popup...' : `Redirecting you to ${redirectTargetLabel}...`}
            </p>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="app-main">
      <section className="container p-6" style={{ textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: 400, margin: '50px auto', padding: 40 }}>
          <div style={{ color: 'var(--color-danger)', fontSize: '2rem', marginBottom: 16 }}>
            ✗
          </div>
          <h2 style={{ color: 'var(--color-danger)', marginBottom: 16 }}>
            Sign-in Failed
          </h2>
          <p style={{ color: 'var(--color-muted)', marginBottom: 16 }}>
            {error || 'An unexpected error occurred during authentication.'}
          </p>
          <p style={{ color: 'var(--color-muted)' }}>
            {window.opener ? 'Closing popup...' : 'Redirecting you back to the sign-in page...'}
          </p>
        </div>
      </section>
    </main>
  )
}
