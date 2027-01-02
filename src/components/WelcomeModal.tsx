import { BaseModal } from './BaseModal'
import { useWelcome, FEATURE_SECTIONS } from '../hooks/useWelcome'

export function WelcomeModal() {
  const { isOpen, currentStep, handleClose, handleNext, handlePrevious, isLastStep } = useWelcome()


  const renderContent = () => {
    if (currentStep === 0) {
      return (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ 
            background: 'var(--color-accent)',
            padding: '20px',
            borderRadius: 'var(--radius-md)',
            color: 'white',
            textAlign: 'center'
          }}>
            <h2 style={{ margin: '0 0 12px 0', fontSize: '24px' }}>
              🚀 Welcome to Angaadi E-Commerce Platform
            </h2>
            <p style={{ margin: 0, fontSize: '16px', opacity: 0.95 }}>
              A comprehensive test automation practice application
            </p>
          </div>
          <p style={{ margin: 0, color: 'var(--color-text)', textAlign: 'center' }}>
            Click "Next" to explore the features available for testing
          </p>
        </div>
      )
    } else if (currentStep <= FEATURE_SECTIONS.length) {
      const section = FEATURE_SECTIONS[currentStep - 1]
      return (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ textAlign: 'center', color: 'var(--color-muted)', fontSize: '14px' }}>
            Section {currentStep} of {FEATURE_SECTIONS.length}
          </div>
          <div className="card" style={{ padding: 20, background: 'var(--color-surface)' }}>
            <h4 style={{ margin: '0 0 16px 0', fontSize: '18px', color: 'var(--color-primary)' }}>
              {section.title}
            </h4>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8 }}>
              {section.features.map((feature, idx) => (
                <li key={idx} style={{ color: 'var(--color-text)' }}>{feature}</li>
              ))}
            </ul>
          </div>
        </div>
      )
    } else {
      return (
        <div style={{ 
          background: 'var(--color-success-container)',
          border: '1px solid var(--color-success)',
          padding: 24,
          borderRadius: 'var(--radius-md)',
          textAlign: 'center',
          display: 'grid',
          gap: 16
        }}>
          <div style={{ fontSize: '48px' }}>🎉</div>
          <p style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: 'var(--color-success)' }}>
            💪 Best Wishes for Your Automation Testing Career!
          </p>
          <p style={{ margin: 0, color: 'var(--color-text)', fontSize: '16px' }}>
            This application is designed to help you practice and master test automation. Happy Testing! 🚀
          </p>
        </div>
      )
    }
  }

  return (
    <BaseModal
      open={isOpen}
      onClose={handleClose}
      title="Welcome QA Automation Engineers! 🎉"
      size="medium"
      testIdPrefix="welcome"
    >
      <div style={{ display: 'grid', gap: 20, minHeight: 300 }}>
        {renderContent()}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          {currentStep > 0 && (
            <button
              className="btn"
              onClick={handlePrevious}
              data-testid="welcome-previous"
              style={{ flex: 1 }}
            >
              ← Previous
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={handleNext}
            data-testid={isLastStep ? "welcome-finish" : "welcome-next"}
            style={{ flex: 1 }}
          >
            {isLastStep ? 'Get Started! 🎯' : 'Next →'}
          </button>
        </div>
      </div>
    </BaseModal>
  )
}
