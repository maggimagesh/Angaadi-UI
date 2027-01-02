import { useState, useEffect } from 'react'
import { useUIStore } from '../store/ui'
import { forgotPassword, verifyOTP, resetPassword } from '../api/user'
import { isStrongPassword } from '../utils/password'

/** Everything the ForgotPasswordModal screen does, without the markup, so each theme can draw it its own way. */
export function useForgotPassword() {
  const {
    forgotPasswordOpen,
    forgotPasswordStep,
    forgotPasswordEmail,
    forgotPasswordResetToken,
    closeForgotPassword,
    setForgotPasswordStep,
    setForgotPasswordEmail,
    setForgotPasswordResetToken,
    openSuccess
  } = useUIStore()

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [otpTimer, setOtpTimer] = useState(0)

  // Reset form when modal opens/closes
  useEffect(() => {
    if (forgotPasswordOpen) {
      setEmail('')
      setOtp('')
      setNewPassword('')
      setConfirmPassword('')
      setShowPasswords(false)
      setError(null)
      setOtpTimer(0)
    }
  }, [forgotPasswordOpen])

  // OTP timer countdown
  useEffect(() => {
    if (otpTimer > 0) {
      const timer = setTimeout(() => setOtpTimer(otpTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [otpTimer])

  // Auto-dismiss error messages after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  const handleEmailSubmit = async () => {
    if (!email.trim()) {
      setError('Please enter your email address')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await forgotPassword({ email })
      if (result.error) {
        setError(result.error.message)
        return
      }

      setForgotPasswordEmail(email)
      setForgotPasswordStep('otp')
      setOtpTimer(30) // 30 seconds for resend
      openSuccess('OTP sent to your email')
    } catch (err) {
      setError('Failed to send OTP. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOTPSubmit = async () => {
    console.log('OTP Submit clicked', { otp, email: forgotPasswordEmail })
    
    if (!otp.trim()) {
      setError('Please enter the OTP')
      return
    }

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    if (!forgotPasswordEmail) {
      setError('Email not found. Please start over.')
      return
    }

    setIsLoading(true)
    setError(null)
    console.log('Calling verifyOTP API...')

    try {
      const result = await verifyOTP({ email: forgotPasswordEmail, otp })
      console.log('verifyOTP response:', result)
      
      if (result.error) {
        console.error('OTP verification error:', result.error)
        setError(result.error.message || 'Invalid OTP. Please try again.')
        setIsLoading(false)
        return
      }

      if (result.resetToken) {
        console.log('OTP verified successfully, resetToken received')
        setForgotPasswordResetToken(result.resetToken)
        setForgotPasswordStep('password')
        openSuccess('OTP verified successfully')
        setIsLoading(false)
      } else {
        console.error('No resetToken in response:', result)
        setError('OTP verification failed. Please try again.')
        setIsLoading(false)
      }
    } catch (err) {
      console.error('Exception during OTP verification:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify OTP. Please try again.'
      setError(errorMessage)
      setIsLoading(false)
    }
  }

  const handlePasswordSubmit = async () => {
    if (!newPassword.trim()) {
      setError('Please enter a new password')
      return
    }

    if (!confirmPassword.trim()) {
      setError('Please confirm your password')
      return
    }

    if (!isStrongPassword(newPassword)) {
      setError('Password is too weak. Please use at least 8 characters with uppercase, lowercase, number, and special character.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (!forgotPasswordResetToken) {
      setError('Reset token not found. Please start over.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await resetPassword({ 
        resetToken: forgotPasswordResetToken, 
        newPassword, 
        confirmPassword 
      })
      if (result.error) {
        setError(result.error.message)
        return
      }

      setForgotPasswordStep('success')
      openSuccess('Password reset successfully')
    } catch (err) {
      setError('Failed to reset password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (!forgotPasswordEmail) return

    setIsLoading(true)
    setError(null)

    try {
      const result = await forgotPassword({ email: forgotPasswordEmail })
      if (result.error) {
        setError(result.error.message)
        return
      }

      setOtpTimer(30) // Reset timer to 30 seconds
      openSuccess('OTP resent to your email')
    } catch (err) {
      setError('Failed to resend OTP. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    if (forgotPasswordStep === 'otp') {
      setForgotPasswordStep('email')
    } else if (forgotPasswordStep === 'password') {
      setForgotPasswordStep('otp')
    }
    setError(null)
  }

  const handleClose = () => {
    closeForgotPassword()
  }

  const getTitle = () => {
    switch (forgotPasswordStep) {
      case 'email': return 'Forgot Password'
      case 'otp': return 'Enter OTP'
      case 'password': return 'Create New Password'
      case 'success': return 'Password Reset Complete'
      default: return 'Forgot Password'
    }
  }

  return {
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
  }
}
