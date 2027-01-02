import { BaseModal } from './BaseModal'
import LoadingSpinner from './LoadingSpinner'
import { useForgotPassword } from '../hooks/useForgotPassword'

export default function ForgotPasswordModal() {
  const {
    forgotPasswordOpen,
    forgotPasswordStep,
    forgotPasswordEmail,
    email,
    setEmail,
    otp,
    setOtp,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPasswords,
    setShowPasswords,
    error,
    isLoading,
    otpTimer,
    handleEmailSubmit,
    handleOTPSubmit,
    handlePasswordSubmit,
    handleResendOTP,
    handleBack,
    handleClose,
    getTitle,
  } = useForgotPassword()


  const renderEmailStep = () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <p style={{ color: 'var(--color-muted)', margin: 0 }}>
        Enter your email address and we'll send you a verification code to reset your password.
      </p>
      
      <div>
        <label className="label" htmlFor="forgot-email">Email Address</label>
        <input
          id="forgot-email"
          data-testid="forgot-email"
          className="input"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleEmailSubmit()}
          autoFocus
        />
      </div>

      {error && (
        <div role="alert" style={{ 
          color: 'var(--color-danger)', 
          wordBreak: 'break-word', 
          overflowWrap: 'break-word',
          whiteSpace: 'normal', 
          maxWidth: '100%',
          width: '100%',
          display: 'block'
        }}>
          {error}
        </div>
      )}

      <button
        className="btn btn-primary"
        onClick={handleEmailSubmit}
        disabled={isLoading}
        data-testid="send-otp-btn"
      >
        {isLoading ? <LoadingSpinner size="small" text="Sending..." /> : 'Send OTP'}
      </button>
    </div>
  )

  const renderOTPStep = () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <p style={{ color: 'var(--color-muted)', margin: 0 }}>
        We've sent a 6-digit verification code to <strong>{forgotPasswordEmail}</strong>
      </p>
      
      <div>
        <label className="label" htmlFor="forgot-otp">Verification Code</label>
        <input
          id="forgot-otp"
          data-testid="forgot-otp"
          className="input"
          type="text"
          placeholder="123456"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          onKeyDown={(e) => e.key === 'Enter' && handleOTPSubmit()}
          autoFocus
          maxLength={6}
        />
      </div>

      {otpTimer > 0 && (
        <div style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
          Resend OTP in {otpTimer} seconds
        </div>
      )}

      {error && (
        <div role="alert" style={{ 
          color: 'var(--color-danger)', 
          wordBreak: 'break-word', 
          overflowWrap: 'break-word',
          whiteSpace: 'normal', 
          maxWidth: '100%',
          width: '100%',
          display: 'block'
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12 }}>
        <button
          className="btn"
          onClick={handleBack}
          disabled={isLoading}
          data-testid="back-btn"
        >
          Back
        </button>
        <button
          className="btn btn-primary"
          onClick={handleOTPSubmit}
          disabled={isLoading}
          data-testid="verify-otp-btn"
        >
          {isLoading ? <LoadingSpinner size="small" text="Verifying..." /> : 'Verify OTP'}
        </button>
      </div>

      {otpTimer === 0 && (
        <button
          className="btn btn-ghost"
          onClick={handleResendOTP}
          disabled={isLoading}
          data-testid="resend-otp-btn"
        >
          Resend OTP
        </button>
      )}
    </div>
  )

  const renderPasswordStep = () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <p style={{ color: 'var(--color-muted)', margin: 0 }}>
        Please create a new password for your account.
      </p>
      
      <div>
        <label className="label" htmlFor="forgot-new-password">New Password</label>
        <input
          id="forgot-new-password"
          data-testid="forgot-new-password"
          className="input"
          type={showPasswords ? 'text' : 'password'}
          placeholder="Create a strong password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoFocus
        />
      </div>

      <div>
        <label className="label" htmlFor="forgot-confirm-password">Confirm New Password</label>
        <input
          id="forgot-confirm-password"
          data-testid="forgot-confirm-password"
          className="input"
          type={showPasswords ? 'text' : 'password'}
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
        />
      </div>

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <input
          type="checkbox"
          checked={showPasswords}
          onChange={(e) => setShowPasswords(e.target.checked)}
        />
        <span className="label">Show passwords</span>
      </label>

      {error && (
        <div role="alert" style={{ 
          color: 'var(--color-danger)', 
          wordBreak: 'break-word', 
          overflowWrap: 'break-word',
          whiteSpace: 'normal', 
          maxWidth: '100%',
          width: '100%',
          display: 'block'
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12 }}>
        <button
          className="btn"
          onClick={handleBack}
          disabled={isLoading}
          data-testid="back-btn"
        >
          Back
        </button>
        <button
          className="btn btn-primary"
          onClick={handlePasswordSubmit}
          disabled={isLoading}
          data-testid="reset-password-btn"
        >
          {isLoading ? <LoadingSpinner size="small" text="Resetting..." /> : 'Reset Password'}
        </button>
      </div>
    </div>
  )

  const renderSuccessStep = () => (
    <div style={{ display: 'grid', gap: 16, textAlign: 'center' }}>
      <div style={{ fontSize: '48px', color: 'var(--color-success)' }}>✓</div>
      <h3 style={{ margin: 0, color: 'var(--color-text)' }}>Password Reset Complete!</h3>
      <p style={{ color: 'var(--color-muted)', margin: 0 }}>
        Your password has been successfully reset. You can now sign in with your new password.
      </p>
      
      <button
        className="btn btn-primary"
        onClick={handleClose}
        data-testid="close-success-btn"
      >
        Close
      </button>
    </div>
  )

  const renderContent = () => {
    switch (forgotPasswordStep) {
      case 'email': return renderEmailStep()
      case 'otp': return renderOTPStep()
      case 'password': return renderPasswordStep()
      case 'success': return renderSuccessStep()
      default: return renderEmailStep()
    }
  }

  return (
    <BaseModal
      open={forgotPasswordOpen}
      onClose={handleClose}
      title={getTitle()}
      size="medium"
      testIdPrefix="forgot-password"
      showCloseButton={forgotPasswordStep !== 'success'}
    >
      {renderContent()}
    </BaseModal>
  )
}
