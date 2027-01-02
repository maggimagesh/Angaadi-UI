import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRIVACY_BODY, TERMS_BODY } from '../data/legalCopy'
import { useOAuthCallback } from '../hooks/useOAuthCallback'
import { useSignIn } from '../hooks/useSignIn'
import { useSignUp } from '../hooks/useSignUp'
import { Foot } from './Foot'
import { db, tid } from './names'
import { Btn, Check, Empty, Field, Page, Problem, Reveal } from './ui'

/* The suites fill these fields by id, test id or this third attribute. */
const named = (id: string) => ({ id, 'data-test-name': id })

function SignIn() {
  const s = useSignIn()
  return (
    <section id="panel-signin" role="tabpanel" aria-labelledby="tab-signin" className={db('stack')}>
      {s.error ? (
        <Problem title="We could not sign you in." {...tid('login-error')}>
          {s.error}
        </Problem>
      ) : null}
      <form
        className={db('stack')}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void s.submitSignIn()
        }}
      >
        <Field
          {...named('login-email')}
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={s.email}
          onChange={(e) => s.setEmail(e.target.value)}
          aria-invalid={s.emailError}
        />
        <Field
          {...named('login-password')}
          label="Password"
          type={s.showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="At least 8 characters"
          value={s.password}
          onChange={(e) => s.setPassword(e.target.value)}
          aria-invalid={s.passwordError}
        />
        <div className={db('row between')}>
          <Check
            {...tid('login-show-password')}
            checked={s.showPassword}
            onChange={(e) => s.setShowPassword(e.target.checked)}
          >
            Show password
          </Check>
          <Check
            {...tid('login-remember')}
            checked={s.remember}
            onChange={(e) => s.setRemember(e.target.checked)}
          >
            Keep me signed in
          </Check>
        </div>
        <Btn
          go
          wide
          type="submit"
          {...tid('login-submit')}
          data-test-name="login-submit"
          disabled={s.isLoading}
        >
          {s.isLoading ? 'Signing in' : 'Sign in'}
        </Btn>
      </form>
      <Btn
        wide
        {...tid('oauth-google')}
        data-test-name="oauth-google"
        disabled={s.isGoogleLoading}
        onClick={() => void s.handleGoogleSignIn()}
      >
        {s.isGoogleLoading ? 'Opening Google' : 'Continue with Google'}
      </Btn>
      <div>
        <button type="button" className={db('link')} {...tid('login-forgot')} onClick={s.openForgotPassword}>
          Forgot password?
        </button>
      </div>
      <div className={db('note stack')} {...tid('demo-credentials')}>
        <h3>Demo accounts for testers</h3>
        {s.demos.map((d, i) => (
          <div key={d.email} className={db('row between')}>
            <span>
              <span {...tid(`demo-cred-email-${i}`)}>{d.email}</span>
              <br />
              <span className={db('m')} {...tid(`demo-cred-password-${i}`)}>
                Password: {d.password}
              </span>
            </span>
            <Btn
              {...tid(`demo-cred-fill-${i}`)}
              aria-label={`Fill ${d.email}`}
              onClick={() => {
                s.setEmail(d.email)
                s.setPassword(d.password)
                s.setRemember(true)
                s.setError(null)
                s.setEmailError(false)
                s.setPasswordError(false)
              }}
            >
              Fill
            </Btn>
          </div>
        ))}
      </div>
      {/* The hook writes here by id. */}
      <div role="status" aria-live="polite" className={db('status')} {...tid('login-status')} />
    </section>
  )
}

function SignUp() {
  const s = useSignUp()
  const secret = s.showPasswords ? 'text' : 'password'
  return (
    <section id="panel-signup" role="tabpanel" aria-labelledby="tab-signup" className={db('stack')}>
      {s.error ? (
        <Problem title="Check the form." {...tid('signup-error')}>
          {s.error}
        </Problem>
      ) : null}
      <form
        className={db('stack')}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void s.submitSignUp()
        }}
      >
        <div className={db('g')} style={{ gap: 16 }}>
          <div className={db('c6')}>
            <Field
              {...named('signup-firstname')}
              label="First name"
              autoComplete="given-name"
              placeholder="Anand"
              value={s.firstName}
              onChange={(e) => s.setFirstName(e.target.value)}
              error={
                s.firstNameError && <span {...tid('signup-firstname-error')}>Letters only, please.</span>
              }
            />
          </div>
          <div className={db('c6')}>
            <Field
              {...named('signup-lastname')}
              label="Last name"
              autoComplete="family-name"
              placeholder="Prakash"
              value={s.lastName}
              onChange={(e) => s.setLastName(e.target.value)}
              error={s.lastNameError && <span {...tid('signup-lastname-error')}>Letters only, please.</span>}
            />
          </div>
        </div>
        <Field
          {...named('signup-email')}
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={s.email}
          onChange={(e) => s.setEmail(e.target.value)}
          error={s.emailError && <span {...tid('signup-email-error')}>Enter your email.</span>}
        />
        <Field
          {...named('signup-password')}
          label="Password"
          type={secret}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={s.password}
          onChange={(e) => s.setPassword(e.target.value)}
          hint={
            <>
              <span className={db('strength')} aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <i key={i} className={db(i < s.passwordStrength ? 'on' : '')} />
                ))}
              </span>
              {s.strengthNote}
            </>
          }
          error={s.passwordError && <span {...tid('signup-password-missing')}>Choose a password.</span>}
        />
        <Field
          {...named('signup-confirm')}
          label="Confirm password"
          type={secret}
          autoComplete="new-password"
          placeholder="Type it again"
          value={s.confirm}
          onChange={(e) => s.setConfirm(e.target.value)}
          error={s.confirmError && <span {...tid('signup-confirm-missing')}>Type the password again.</span>}
        />
        <Check
          {...tid('signup-show-passwords')}
          checked={s.showPasswords}
          onChange={(e) => s.setShowPasswords(e.target.checked)}
        >
          Show passwords
        </Check>
        <Check
          {...tid('signup-terms')}
          checked={s.accepted}
          onChange={(e) => s.setAccepted(e.target.checked)}
        >
          I agree to the{' '}
          <button
            type="button"
            className={db('link')}
            {...tid('link-terms')}
            onClick={() => s.openDoc('Conditions of Use', TERMS_BODY)}
          >
            Conditions of Use
          </button>{' '}
          and{' '}
          <button
            type="button"
            className={db('link')}
            {...tid('link-privacy')}
            onClick={() => s.openDoc('Privacy Notice', PRIVACY_BODY)}
          >
            Privacy Notice
          </button>
        </Check>
        <Btn
          go
          wide
          type="submit"
          {...tid('signup-submit')}
          data-test-name="signup-submit"
          disabled={s.isLoading}
        >
          {s.isLoading ? 'Creating your account' : 'Create account'}
        </Btn>
      </form>
      <div role="status" aria-live="polite" className={db('status')} {...tid('signup-status')} />
    </section>
  )
}

export function Auth() {
  const [joining, setJoining] = useState(false)
  const title = joining ? 'Join the counter.' : 'Good to see you.'
  return (
    <div className="db">
      <main data-testid="auth-page">
        <div className={db('page wrap')}>
          <div className={db('g')} style={{ alignItems: 'stretch' }}>
            <div className={db('c6 sunrise dawn')}>
              <h1>
                <Reveal key={title} text={title} />
              </h1>
              <p className={db('m')} style={{ marginTop: 20, maxWidth: '34ch' }}>
                {joining
                  ? 'Two minutes now, and your basket follows you everywhere after.'
                  : 'Your basket, orders and saved things are where you left them.'}
              </p>
            </div>
            <div className={db('c6')}>
              <div className={db('win stack')}>
                <div className={db('seg full')} role="tablist" aria-label="Sign in or create an account">
                  {(
                    [
                      ['signin', 'Sign in', false],
                      ['signup', 'Create account', true],
                    ] as const
                  ).map(([k, label, on]) => (
                    <button
                      key={k}
                      type="button"
                      role="tab"
                      {...tid(`tab-${k}`)}
                      aria-selected={joining === on}
                      aria-controls={`panel-${k}`}
                      onClick={() => setJoining(on)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {joining ? <SignUp /> : <SignIn />}
                <p>
                  {joining ? 'Already have an account?' : 'New to Angaadi?'}{' '}
                  <button
                    type="button"
                    className={db('link')}
                    {...tid('auth-switch')}
                    onClick={() => setJoining(!joining)}
                  >
                    {joining ? 'Sign in' : 'Create one'}
                  </button>
                </p>
                <p className={db('m')}>
                  By continuing you agree to the <Link to="/crawlableDocuments">Conditions of Use</Link> and{' '}
                  <Link to="/crawlableDocuments">Privacy Notice</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Foot />
    </div>
  )
}

export function Callback() {
  const { status, error, redirectTargetLabel } = useOAuthCallback()
  const next = window.opener ? 'This window closes by itself.' : null
  return (
    <Page foot={false} data-testid="oauth-callback">
      <div role="status" aria-live="polite">
        {status === 'loading' ? (
          <Empty title="Signing you in." body="Google has handed you back to us. This takes a second." />
        ) : status === 'success' ? (
          <Empty title="You are in." body={next ?? `Opening ${redirectTargetLabel}.`} />
        ) : (
          <Empty
            title="That sign-in did not work."
            body={
              <>
                {error || 'Something unexpected happened along the way.'}
                <br />
                {next ?? 'Taking you back to the sign-in page.'}
              </>
            }
          />
        )}
      </div>
    </Page>
  )
}
