import { useState, useEffect } from 'react'

export const WELCOME_MODAL_SEEN_KEY = 'angaadi.welcome.seen'

export const FEATURE_SECTIONS = [
  {
    title: '🔐 Authentication & User Management',
    features: [
      'User Registration (Sign Up) with validation',
      'User Sign In with email/password',
      'Google OAuth Integration (SSO)',
      'Forgot Password flow (OTP verification)',
      'Password Reset functionality',
      'Session management with tokens',
      'User Profile management',
      'Sign Out functionality'
    ]
  },
  {
    title: '🛍️ Product & Shopping Features',
    features: [
      'Product Listing with multiple categories',
      'Product Search functionality',
      'Product Filtering (by category, brand, price)',
      'Product Sorting (price, rating, name)',
      'Product Details page',
      'Product Image gallery',
      'Product Reviews and Ratings',
      'Shopping Cart (Add, Update, Remove items)',
      'Cart persistence across sessions',
      'Wishlist functionality'
    ]
  },
  {
    title: '👤 Profile & Preferences',
    features: [
      'Physical Stats (Height & Weight tracking)',
      'Fit Attributes management',
      'Age Group preferences',
      'Shoe Size selection',
      'Department preferences (Men/Women/Kids)',
      'Profile information update'
    ]
  },
  {
    title: '🎨 UI/UX Features',
    features: [
      'Responsive Design (Mobile, Tablet, Desktop)',
      'Modal dialogs and popups',
      'Toast/Success notifications',
      'Loading states and spinners',
      'Form validation with error messages',
      'Auto-dismiss error messages (5 seconds)',
      'Navigation between pages',
      'Breadcrumb navigation'
    ]
  },
  {
    title: '🧪 Test Automation Ready',
    features: [
      'Consistent data-testid attributes',
      'Unique element IDs for easy selection',
      'ARIA labels for accessibility testing',
      'Multiple demo accounts for testing',
      'API integration with real backend',
      'Error handling and edge cases',
      'Session persistence testing'
    ]
  }
]

/** Everything the WelcomeModal screen does, without the markup, so each theme can draw it its own way. */
export function useWelcome() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem(WELCOME_MODAL_SEEN_KEY)
    if (!hasSeenWelcome) {
      // Show modal after a short delay for better UX
      const timer = setTimeout(() => {
        setIsOpen(true)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleClose = () => {
    localStorage.setItem(WELCOME_MODAL_SEEN_KEY, 'true')
    setIsOpen(false)
  }

  const handleNext = () => {
    if (currentStep < FEATURE_SECTIONS.length) {
      setCurrentStep(currentStep + 1)
    } else {
      handleClose()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const isLastStep = currentStep === FEATURE_SECTIONS.length

  return {
    isOpen,
    currentStep,
    handleClose,
    handleNext,
    handlePrevious,
    isLastStep,
  }
}
