/* Everything that floats above a page: toast, documents, sign-in, password reset, welcome, cookies. */
import { useEffect } from 'react'
import { useCookieBanner } from '../hooks/useCookieBanner'
import { useForgotPassword } from '../hooks/useForgotPassword'
import { useSignInModal } from '../hooks/useSignInModal'
import { FEATURE_SECTIONS, useWelcome } from '../hooks/useWelcome'
import { useUIStore } from '../store/ui'
import { db, tid } from './names'
import { Btn, Bullets, Check, Field, Icon, Problem, Sheet } from './ui'

function Toast() {
  const { successOpen, successMessage, successDurationMs, closeSuccess } = useUIStore()
  useEffect(() => {
    if (!successOpen) return
    const t = window.setTimeout(closeSuccess, successDurationMs)
    return () => window.clearTimeout(t)
  }, [successOpen, successMessage, successDurationMs, closeSuccess])
  if (!successOpen) return null
  return (
    <div className={db('toast on')} role="status" aria-live="polite" {...tid('success-toast')}>
      <span className={db('dot')} aria-hidden="true" />
      <span {...tid('success-title')} style={{ flex: 1 }}>
        {successMessage}
      </span>
      <button
        type="button"
        className={db('ico')}
        aria-label="Close"
        {...tid('success-close')}
        onClick={closeSuccess}
      >
        <Icon n="close" />
      </button>
    </div>
  )
}

function Doc() {
  const { termsOpen, termsTitle, termsBody, closeDoc } = useUIStore()
  if (!termsOpen) return null
  return (
    <Sheet title={termsTitle ?? 'Document'} onClose={closeDoc} id="doc-modal" closeId="doc-close">
      {/* Our own constant copy, never user input. */}
      <div
        className={db('prose')}
        {...tid('doc-body')}
        dangerouslySetInnerHTML={{ __html: termsBody ?? '' }}
      />
    </Sheet>
  )
}

function SignIn() {
  const s = useSignInModal()
  if (!s.signInModalOpen) return null
  return (
    <Sheet title="Sign in to continue" onClose={s.closeSignInModal} id="signin-modal">
      <p className={db('m')}>Your basket, saved things and orders follow you once you are signed in.</p>
      <form
        className={db('stack')}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void s.handleSignIn()
        }}
      >
        <Field
          id="modal-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={s.email}
          disabled={s.isLoading}
          onChange={(e) => s.setEmail(e.target.value)}
        />
        <Field
          id="modal-password"
          label="Password"
          type={s.showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          value={s.password}
          disabled={s.isLoading}
          onChange={(e) => s.setPassword(e.target.value)}
        />
        <Check checked={s.showPassword} onChange={(e) => s.setShowPassword(e.target.checked)}>
          Show password
        </Check>
        {s.error ? <Problem>{s.error}</Problem> : null}
        <Btn go type="submit" disabled={s.isLoading}>
          {s.isLoading ? 'Signing in' : 'Sign in'}
        </Btn>
      </form>
      <p>
        New here?{' '}
        <button type="button" className={db('link')} onClick={s.handleSignUp} disabled={s.isLoading}>
          Create an account
        </button>
      </p>
    </Sheet>
  )
}

const RESET_TITLES = {
  email: 'Reset your password',
  otp: 'Check your email',
  password: 'Choose a new password',
  success: 'Password changed',
}
function Forgot() {
  const f = useForgotPassword()
  if (!f.forgotPasswordOpen) return null
  const step = f.forgotPasswordStep
  const problem = f.error ? <Problem>{f.error}</Problem> : null
  const back = (
    <Btn data-testid="back-btn" onClick={f.handleBack} disabled={f.isLoading}>
      Back
    </Btn>
  )
  const submit = {
    email: f.handleEmailSubmit,
    otp: f.handleOTPSubmit,
    password: f.handlePasswordSubmit,
    success: f.handleClose,
  }[step]
  return (
    <Sheet
      title={RESET_TITLES[step]}
      onClose={f.handleClose}
      id="forgot-password-modal"
      contentId="forgot-password-content"
      titleId="forgot-password-title"
      closeId={step === 'success' ? null : 'forgot-password-close'}
    >
      <form
        key={step}
        className={db('stack')}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        {step === 'email' ? (
          <>
            <p className={db('m')}>We send a six-digit code to your email.</p>
            <Field
              id="forgot-email"
              label="Email"
              type="email"
              autoFocus
              placeholder="you@example.com"
              value={f.email}
              onChange={(e) => f.setEmail(e.target.value)}
            />
            {problem}
            <Btn go type="submit" data-testid="send-otp-btn" disabled={f.isLoading}>
              {f.isLoading ? 'Sending' : 'Send code'}
            </Btn>
          </>
        ) : step === 'otp' ? (
          <>
            <p className={db('m')}>Enter the six-digit code we sent to {f.forgotPasswordEmail}.</p>
            <Field
              id="forgot-otp"
              label="Code"
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={f.otp}
              onChange={(e) => f.setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
            {problem}
            <div className={db('row')}>
              <Btn go type="submit" data-testid="verify-otp-btn" disabled={f.isLoading}>
                {f.isLoading ? 'Checking' : 'Continue'}
              </Btn>
              {back}
              {f.otpTimer > 0 ? (
                <span className={db('m num')}>New code in {f.otpTimer} s</span>
              ) : (
                <Btn
                  data-testid="resend-otp-btn"
                  onClick={() => void f.handleResendOTP()}
                  disabled={f.isLoading}
                >
                  Send it again
                </Btn>
              )}
            </div>
          </>
        ) : step === 'password' ? (
          <>
            <Field
              id="forgot-new-password"
              label="New password"
              type={f.showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              autoFocus
              value={f.newPassword}
              onChange={(e) => f.setNewPassword(e.target.value)}
            />
            <Field
              id="forgot-confirm-password"
              label="Confirm new password"
              type={f.showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              value={f.confirmPassword}
              onChange={(e) => f.setConfirmPassword(e.target.value)}
            />
            <Check checked={f.showPasswords} onChange={(e) => f.setShowPasswords(e.target.checked)}>
              Show passwords
            </Check>
            {problem}
            <div className={db('row')}>
              <Btn go type="submit" data-testid="reset-password-btn" disabled={f.isLoading}>
                {f.isLoading ? 'Saving' : 'Save password'}
              </Btn>
              {back}
            </div>
          </>
        ) : (
          <>
            <p>You can sign in with the new one now.</p>
            <Btn go type="submit" data-testid="close-success-btn">
              Back to sign in
            </Btn>
          </>
        )}
      </form>
    </Sheet>
  )
}

/** The shared copy opens every heading with an emoji; this theme goes without. */
const words = (s: string) => s.replace(/^[^\p{L}]+/u, '')
function Welcome() {
  const w = useWelcome()
  if (!w.isOpen) return null
  const section = FEATURE_SECTIONS[w.currentStep - 1]
  return (
    <Sheet
      title={w.currentStep === 0 ? 'Welcome, testers' : section ? words(section.title) : 'That is everything'}
      onClose={w.handleClose}
      id="welcome-modal"
      contentId="welcome-content"
      titleId="welcome-title"
      closeId="welcome-close"
    >
      {w.currentStep === 0 ? (
        <p>
          Angaadi is a demo shop for practising test automation. Everything you can click here behaves like a
          real shop, and nothing is ever charged.
        </p>
      ) : section ? (
        <Bullets>{section.features}</Bullets>
      ) : (
        <p>Break things, write tests, come back often.</p>
      )}
      <div className={db('row between')}>
        <span className={db('m num')}>
          {w.currentStep > 0 && section ? `${w.currentStep} of ${FEATURE_SECTIONS.length}` : ''}
        </span>
        <div className={db('row')}>
          {w.currentStep > 0 ? (
            <Btn data-testid="welcome-previous" onClick={w.handlePrevious}>
              Back
            </Btn>
          ) : null}
          <Btn go data-testid={w.isLastStep ? 'welcome-finish' : 'welcome-next'} onClick={w.handleNext}>
            {w.isLastStep ? 'Start exploring' : 'Next'}
          </Btn>
        </div>
      </div>
    </Sheet>
  )
}

function Cookies() {
  const c = useCookieBanner()
  if (!c.showBanner) return null
  return (
    <section className={db('cookie win stack')} aria-label="Cookies" data-testid="cookie-banner">
      <h2>Two kinds of cookies</h2>
      <p className={db('m')}>
        Some keep your basket. Others tell us which pages are slow. You choose the second kind.{' '}
        <a className={db('link')} href="/cookie-consent">
          Cookie policy
        </a>
      </p>
      {c.showManage ? (
        <div>
          <Check sw checked disabled readOnly>
            Needed for the shop
          </Check>
          <Check sw checked={c.optionalCookies} onChange={(e) => c.setOptionalCookies(e.target.checked)}>
            Help us measure
          </Check>
        </div>
      ) : null}
      <div className={db('row')}>
        {c.showManage ? (
          <>
            <Btn go onClick={c.handleManageOk}>
              Save my choice
            </Btn>
            <Btn onClick={() => c.setShowManage(false)}>Back</Btn>
          </>
        ) : (
          <>
            <Btn go onClick={c.handleAccept}>
              Accept
            </Btn>
            <Btn onClick={() => c.setShowManage(true)}>Manage</Btn>
          </>
        )}
      </div>
    </section>
  )
}

export const Layers = () => (
  <div className="db">
    <Toast />
    <Doc />
    <SignIn />
    <Forgot />
    <Welcome />
    <Cookies />
  </div>
)
