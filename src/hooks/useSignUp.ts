import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isStrongPassword } from '../utils/password'
import { useUIStore } from '../store/ui'
import { isLettersOnly } from '../utils/name'
import { createUserRecord } from '../api/user'
import { useAuthStore } from '../store/auth'
import { clearAuthRedirect, getAuthRedirect } from '../utils/authRedirect'

/** Everything the SignUpPanel screen does, without the markup, so each theme can draw it its own way. */
export function useSignUp() {
  const navigate = useNavigate()
  const location = useLocation()
  const openSuccessWithDuration = useUIStore(s => s.openSuccessWithDuration)
  const openDoc = useUIStore(s => s.openDoc)
  const login = useAuthStore(s => s.login)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [, setSuccess] = useState(false) // state retained for potential future UX; value not read
  const [firstNameError, setFirstNameError] = useState(false)
  const [lastNameError, setLastNameError] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [passwordError, setPasswordError] = useState(false)
  const [confirmError, setConfirmError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const statusEl = document.getElementById('signup-status')
    if (statusEl) statusEl.textContent = error ?? ''
    if (error) {
      const t = setTimeout(() => {
        setError(null)
        const s = document.getElementById('signup-status')
        if (s) s.textContent = ''
        setFirstNameError(false)
        setLastNameError(false)
        setEmailError(false)
        setPasswordError(false)
        setConfirmError(false)
      }, 5000)
      return () => clearTimeout(t)
    }
  }, [error])

  // Presentational only — submission still gates on isStrongPassword().
  const passwordStrength = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  const strengthNote = !password
    ? 'Eight characters, mixed case, a number and a symbol.'
    : ['Too short.', 'Weak — add mixed case.', 'Fair — add a number.', 'Good — add a symbol.', 'Strong.'][
        passwordStrength
      ]

  // Auto-dismiss inline field errors even when no top-level error is set
  useEffect(() => {
    if (firstNameError || lastNameError || emailError || passwordError || confirmError) {
      const t = setTimeout(() => {
        setFirstNameError(false)
        setLastNameError(false)
        setEmailError(false)
        setPasswordError(false)
        setConfirmError(false)
      }, 5000)
      return () => clearTimeout(t)
    }
  }, [firstNameError, lastNameError, emailError, passwordError, confirmError])
  const submitSignUp = () => {
    setError(null)
    setFirstNameError(false)
    setLastNameError(false)
    setEmailError(false)
    setPasswordError(false)
    setConfirmError(false)
    const firstMissing = !firstName || !isLettersOnly(firstName)
    const lastMissing = !lastName || !isLettersOnly(lastName)
    const emailMissing = !email
    const passMissing = !password
    const confirmMissing = !confirm
    const allEmpty = !firstName && !lastName && !email && !password && !confirm

    if (allEmpty) {
      setFirstNameError(true)
      setLastNameError(true)
      setEmailError(true)
      setPasswordError(true)
      setConfirmError(true)
      setError('Fill all fields')
      return
    }

    if (firstMissing) setFirstNameError(true)
    if (lastMissing) setLastNameError(true)
    if (emailMissing) setEmailError(true)
    if (passMissing) setPasswordError(true)
    if (confirmMissing) setConfirmError(true)
    if (firstMissing || lastMissing || emailMissing || passMissing || confirmMissing) {
      return
    }
    if (!isStrongPassword(password)) {
      setError('Password too weak')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    if (!accepted) {
      setError('Accept terms to continue')
      return
    }
    ;(async () => {
      setIsLoading(true);
      try {
        const res = await createUserRecord({
          firstName,
          lastName,
          emailId: email,
          password,
        })
        if (res.error) {
          setError(res.error.message)
          return
        }
        const s = document.getElementById('signup-status')
        if (s) s.textContent = ''
        setSuccess(true)
        login({ emailId: email, firstName, lastName })
        const redirectTo = getAuthRedirect(location.search, location.state)
        clearAuthRedirect()
        openSuccessWithDuration(
          redirectTo === '/profile'
            ? 'Account created. Opening Profile & fit.'
            : 'Account created successfully',
          2000
        )
        setTimeout(() => {
          navigate(redirectTo, { replace: true })
        }, 2100)
      } catch (error) {
        setError('An unexpected error occurred. Please try again.')
      } finally {
        setIsLoading(false);
      }
    })()
  }

  return {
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
  }
}
