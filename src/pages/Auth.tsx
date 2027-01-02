import { useState } from 'react'
import { Link } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import { Footer } from '../components/Footer'
import { artUrl, currentTheme, heroImageForTheme } from '../data/catalog'
import { useTheme } from '../theme/useTheme'
import { useSignIn } from '../hooks/useSignIn'
import { useSignUp } from '../hooks/useSignUp'

type AuthTab = 'signin' | 'signup'

/**
 * Errors render as a 2px accent-bordered block above the form: an 11px
 * uppercase label naming what failed, then the message in accent-700.
 */
function AuthError({ label, message, id, testId }: { label: string; message: string; id?: string; testId?: string }) {
  return (
    <div className="auth-error" role="alert" id={id} data-testid={testId}>
      <div className="auth-error-label">{label}</div>
      <div className="auth-error-body">{message}</div>
    </div>
  )
}

export default function AuthPage() {
  const { theme } = useTheme()
  const isLiquid = theme === 'liquid-glass'
  const [tab, setTab] = useState<AuthTab>('signin')

  return (
    <main className={`app-main${isLiquid ? ' tg-auth-main' : ''}`}>
      <section className="auth-page" aria-label="Authentication">
        <div className="auth-shell">
          {/* Brand/editorial panel — shown by the Royal Noir and Liquid Glass
              themes only (hidden in macOS 27, which keeps its own layout). */}
          <aside className="auth-brand" aria-hidden="true">
            <img className="auth-brand-bg" src={heroImageForTheme()} alt="" />
            <div className="auth-brand-copy">
              <p className="auth-brand-kicker">{isLiquid ? "Chennai's electronics angaadi" : 'Angaadi'}</p>
              <p className="auth-brand-title">{isLiquid ? 'Vanakkam.' : 'Specs, not spin.'}</p>
              <p className="auth-brand-sub">
                {isLiquid
                  ? 'Good gadgets, honest prices, no drama. Sign in and your basket, wishlist and orders follow you.'
                  : 'Every price checked, every spec on the table. Sign in and your cart, wishlist and orders follow you.'}
              </p>
              <ul className="auth-brand-points">
                <li>{isLiquid ? 'Basket' : 'Cart'} &amp; wishlist across devices</li>
                <li>Order tracking, door to door</li>
                <li>Returns without the runaround</li>
              </ul>
            </div>
            <div className="auth-brand-tiles">
              <img src={artUrl('smartphone')} alt="" />
              <img src={artUrl('smartwatch')} alt="" />
              <img src={artUrl('earphones')} alt="" />
            </div>
            <p className="auth-brand-word">{isLiquid ? 'angaadi.' : 'ANGAADI'}</p>
          </aside>
        <div className="auth-column">
          <Link to="/" className="auth-logo" aria-label="Angaadi Home">
            angaadi<span>{isLiquid ? '.' : '.in'}</span>
          </Link>

          <div className="auth-card">
          <nav aria-label="Auth tabs" className="auth-tabs" role="tablist">
            <button
              id="tab-signin"
              data-testid="tab-signin"
              className="auth-tab"
              role="tab"
              aria-selected={tab === 'signin'}
              aria-controls="panel-signin"
              onClick={() => setTab('signin')}
            >
              Sign in
            </button>
            <button
              id="tab-signup"
              data-testid="tab-signup"
              className="auth-tab"
              role="tab"
              aria-selected={tab === 'signup'}
              aria-controls="panel-signup"
              onClick={() => setTab('signup')}
            >
              Create account
            </button>
          </nav>

          {tab === 'signin' ? (
            <SignInPanel onSwitch={() => setTab('signup')} />
          ) : (
            <SignUpPanel onSwitch={() => setTab('signin')} />
          )}
          </div>

          <div className="auth-divider">
            {tab === 'signin' ? 'New to Angaadi?' : 'Already shopping with us?'}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-block"
            id="auth-switch"
            data-testid="auth-switch"
            onClick={() => setTab(tab === 'signin' ? 'signup' : 'signin')}
          >
            {tab === 'signin' ? 'Create your Angaadi account' : 'Sign in to your account'}
          </button>

          <p className="auth-fine">
            By continuing, you agree to Angaadi&rsquo;s{' '}
            <Link to="/crawlableDocuments">Conditions of Use</Link> and{' '}
            <Link to="/crawlableDocuments">Privacy Notice</Link>.
          </p>
        </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}

function SignInPanel({ onSwitch }: { onSwitch: () => void }) {
  const {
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
  } = useSignIn()


  return (
    <section id="panel-signin" role="tabpanel" aria-labelledby="tab-signin">
      <h1>{currentTheme() === 'liquid-glass' ? 'Vanakkam.' : 'Sign in'}</h1>
      <p className="auth-lede">
        {currentTheme() === 'liquid-glass'
          ? 'Sign in — your basket and wishlist follow you across devices.'
          : 'Your cart and wishlist follow you across devices.'}
      </p>

      {error && (
        <AuthError label="Sign in failed" message={error} id="login-error" testId="login-error" />
      )}

      <div className="auth-stack">
        <div className="field">
          <label className="field-label" htmlFor="login-email">Email</label>
          <input id="login-email" data-testid="login-email" data-test-name="login-email" className={`input${emailError ? ' has-error' : ''}`} type="email" placeholder="you@example.com" aria-label="Email" value={email} onChange={(e)=>setEmail(e.target.value)} aria-invalid={emailError}
          />
        </div>

        <div className="field">
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'baseline'}}>
            <label className="field-label" htmlFor="login-password">Password</label>
            <button
              className="linkish"
              id="login-forgot"
              data-testid="login-forgot"
              data-test-name="login-forgot"
              onClick={openForgotPassword}
            >
              Forgot?
            </button>
          </div>
          <input id="login-password" data-testid="login-password" data-test-name="login-password" className={`input${passwordError ? ' has-error' : ''}`} type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" aria-label="Password" value={password} onChange={(e)=>setPassword(e.target.value)} aria-invalid={passwordError}
          />
        </div>

        <label className="check-row">
          <input id="login-show-password" data-testid="login-show-password" type="checkbox" aria-checked={showPassword} checked={showPassword} onChange={(e)=>setShowPassword(e.target.checked)} />
          <span>Show password</span>
        </label>

        <label className="check-row">
          <input id="login-remember" data-testid="login-remember" data-test-name="login-remember" type="checkbox" aria-checked={remember} checked={remember} onChange={(e)=>setRemember(e.target.checked)} />
          <span>Keep me signed in</span>
        </label>

        <button
          className="btn btn-primary btn-block"
          id="login-submit"
          data-testid="login-submit"
          data-test-name="login-submit"
          aria-label="Sign In"
          disabled={isLoading}
          onClick={submitSignIn}
        >
          {isLoading ? <LoadingSpinner size="small" text="Signing in..." /> : 'Sign in'}
        </button>

        <button
          className="btn btn-secondary btn-block"
          style={{ justifyContent: 'center', marginTop: 0 }}
          id="oauth-google"
          data-testid="oauth-google"
          data-test-name="oauth-google"
          aria-label="Sign In with Google"
          disabled={isGoogleLoading}
          onClick={handleGoogleSignIn}
        >
          {isGoogleLoading ? <LoadingSpinner size="small" text="Signing in..." /> : 'Continue with Google'}
        </button>
      </div>

      <hr className="hr" style={{ margin: '22px 0' }} />

      <div style={{ fontSize: 14 }}>
        New here?{' '}
        <button type="button" className="linkish" onClick={onSwitch}>
          Create an account
        </button>
      </div>

      <div className="demo-block" id="demo-credentials" data-testid="demo-credentials" aria-label="Demo login credentials">
        <div className="demo-row">
          <span className="kicker">Demo accounts</span>
        </div>
        {demos.map((d, idx) => (
          <div key={idx} className="demo-row">
            <div>
              <div id={`demo-cred-email-${idx}`} data-testid={`demo-cred-email-${idx}`}>{d.email}</div>
              <div id={`demo-cred-password-${idx}`} data-testid={`demo-cred-password-${idx}`} style={{color:'var(--color-neutral-700)'}}>Password: {d.password}</div>
            </div>
            <button
              className="btn btn-secondary"
              id={`demo-cred-fill-${idx}`}
              data-testid={`demo-cred-fill-${idx}`}
              aria-label={`Fill ${d.email}`}
              onClick={() => {
                setEmail(d.email)
                setPassword(d.password)
                setRemember(true)
                setError(null)
                setEmailError(false)
                setPasswordError(false)
              }}
            >
              Fill
            </button>
          </div>
        ))}
      </div>

      <div className="visually-hidden" role="status" aria-live="polite" id="login-status" data-testid="login-status" />
    </section>
  )
}

function SignUpPanel({ onSwitch }: { onSwitch: () => void }) {
  const {
    openDoc,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    password,
    setPassword,
    showPasswords,
    setShowPasswords,
    confirm,
    setConfirm,
    accepted,
    setAccepted,
    error,
    firstNameError,
    lastNameError,
    emailError,
    passwordError,
    confirmError,
    isLoading,
    passwordStrength,
    strengthNote,
    submitSignUp,
  } = useSignUp()


  return (
    <section id="panel-signup" role="tabpanel" aria-labelledby="tab-signup">
      <h1>Create your account</h1>
      <p className="auth-lede">Two minutes now, and your cart follows you everywhere after.</p>

      {error && (
        <AuthError label="Check the form" message={error} id="signup-error" testId="signup-error" />
      )}

      <div className="auth-stack">
        <div className="field-grid">
          <div className="field">
            <label className="field-label" htmlFor="signup-firstname">First name</label>
            <input id="signup-firstname" data-testid="signup-firstname" data-test-name="signup-firstname" className={`input${firstNameError ? ' has-error' : ''}`} type="text" placeholder="Anand" aria-label="First name" value={firstName} onChange={(e)=>setFirstName(e.target.value)} aria-invalid={firstNameError} />
            {firstNameError && (
              <div id="signup-firstname-error" data-testid="signup-firstname-error" role="alert" className="field-error">Enter a valid first name (letters only)</div>
            )}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="signup-lastname">Last name</label>
            <input id="signup-lastname" data-testid="signup-lastname" data-test-name="signup-lastname" className={`input${lastNameError ? ' has-error' : ''}`} type="text" placeholder="Prakash" aria-label="Last name" value={lastName} onChange={(e)=>setLastName(e.target.value)} aria-invalid={lastNameError} />
            {lastNameError && (
              <div id="signup-lastname-error" data-testid="signup-lastname-error" role="alert" className="field-error">Enter a valid last name (letters only)</div>
            )}
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="signup-email">Email</label>
          <input id="signup-email" data-testid="signup-email" data-test-name="signup-email" className={`input${emailError ? ' has-error' : ''}`} type="email" placeholder="you@example.com" aria-label="Email" value={email} onChange={(e)=>setEmail(e.target.value)} aria-invalid={emailError} />
          {emailError && (
            <div id="signup-email-error" data-testid="signup-email-error" role="alert" className="field-error">Enter email id</div>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="signup-password">Password</label>
          <input id="signup-password" data-testid="signup-password" data-test-name="signup-password" className={`input${passwordError ? ' has-error' : ''}`} type={showPasswords ? 'text' : 'password'} placeholder="At least 8 characters" aria-label="Password" value={password} onChange={(e)=>setPassword(e.target.value)} aria-invalid={passwordError || (!!error && error.includes('Password'))} />
          <div className="strength-meter" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <i key={i} className={i < passwordStrength ? 'on' : ''} />
            ))}
          </div>
          <div className="strength-note">{strengthNote}</div>
          {passwordError && (
            <div id="signup-password-missing" data-testid="signup-password-missing" role="alert" className="field-error">Enter password</div>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="signup-confirm">Confirm password</label>
          <input id="signup-confirm" data-testid="signup-confirm" data-test-name="signup-confirm" className={`input${confirmError ? ' has-error' : ''}`} type={showPasswords ? 'text' : 'password'} placeholder="Type it again" aria-label="Confirm password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} aria-invalid={confirmError} />
          {confirmError && (
            <div id="signup-confirm-missing" data-testid="signup-confirm-missing" role="alert" className="field-error">Enter confirm password</div>
          )}
        </div>

        <label className="check-row">
          <input id="signup-show-passwords" data-testid="signup-show-passwords" type="checkbox" aria-checked={showPasswords} checked={showPasswords} onChange={(e)=>setShowPasswords(e.target.checked)} />
          <span>Show password</span>
        </label>

        <label className="check-row is-block">
          <input id="signup-terms" data-testid="signup-terms" data-test-name="signup-terms" type="checkbox" aria-checked={accepted} checked={accepted} onChange={(e)=>setAccepted(e.target.checked)} />
          <span>
            I agree to the{' '}
            <button type="button" className="linkish" id="link-terms" data-testid="link-terms" onClick={() => openDoc('Terms & Conditions', TERMS_BODY)}>terms of sale</button>
            {' '}and the{' '}
            <button type="button" className="linkish" id="link-privacy" data-testid="link-privacy" onClick={() => openDoc('Privacy Policy', PRIVACY_BODY)}>privacy notice</button>.
          </span>
        </label>

        <button
          className="btn btn-primary btn-block"
          id="signup-submit"
          data-testid="signup-submit"
          data-test-name="signup-submit"
          aria-label="Sign Up"
          disabled={isLoading}
          onClick={submitSignUp}
        >
          {isLoading ? <LoadingSpinner size="small" text="Creating account..." /> : 'Create account'}
        </button>
      </div>

      <hr className="hr" style={{ margin: '22px 0' }} />

      <div style={{ fontSize: 14 }}>
        Already registered?{' '}
        <button type="button" className="linkish" onClick={onSwitch}>
          Sign in
        </button>
      </div>

      <div className="visually-hidden" role="status" aria-live="polite" id="signup-status" data-testid="signup-status" />
    </section>
  )
}

const TERMS_BODY = `
<p>Welcome to Angaadi. By creating an account you agree to the following terms and conditions:</p>
<ol>
  <li><strong>Account Responsibility</strong>: You are responsible for maintaining the confidentiality of your credentials and all activities under your account.</li>
  <li><strong>Acceptable Use</strong>: You agree to use our services only for lawful purposes and in accordance with these terms.</li>
  <li><strong>Orders</strong>: All orders are subject to availability and confirmation of the order price. Once placed, orders cannot be cancelled.</li>
  <li><strong>Content</strong>: Product descriptions, images, and specifications are provided by sellers and manufacturers. We strive for accuracy but cannot guarantee complete precision.</li>
  <li><strong>Termination</strong>: We reserve the right to suspend or terminate accounts that violate our terms of service.</li>
  <li><strong>Governing Law</strong>: These terms are governed by the laws of India and subject to the jurisdiction of Indian courts.</li>
  <li><strong>Contact</strong>: For support or queries, reach us at support@angaadi.com.</li>
  <li><strong>Updates</strong>: Terms may be updated periodically; continued use of our services indicates acceptance of any changes.</li>
</ol>
`

const PRIVACY_BODY = `
<p>At Angaadi, we value your privacy and are committed to protecting your personal information.</p>
<ul>
  <li><strong>Data Collected</strong>: We collect your name, email address, shipping address, and payment information to process orders and provide customer support.</li>
  <li><strong>Usage</strong>: Your data is used to process orders, manage your account, send order updates, and improve our services.</li>
  <li><strong>Cookies</strong>: We use cookies and local storage to maintain your session, remember preferences, and enhance your shopping experience.</li>
  <li><strong>Sharing</strong>: We do not sell your personal information. Data may be shared with payment processors and delivery partners solely to fulfill orders.</li>
  <li><strong>Security</strong>: We implement industry-standard security measures to protect your data, including encryption and secure servers.</li>
  <li><strong>Retention</strong>: Your data is retained as long as your account is active or as needed to provide services and comply with legal obligations.</li>
  <li><strong>Your Rights</strong>: You can access, update, or delete your personal information by contacting our support team or through your account settings.</li>
</ul>
`
