import LoadingSpinner from './LoadingSpinner';
import { BaseModal } from './BaseModal';
import { ToggleButtonGroup } from './ToggleButtonGroup';
import { ErrorMessage } from './ErrorMessage';
import { useHeightWeight, type HeightWeightModalProps } from '../hooks/useHeightWeight'

export default function HeightWeightModal({ open, onClose, onSave }: HeightWeightModalProps) {
  const {
    heightValue,
    setHeightValue,
    heightUnit,
    setHeightUnit,
    weightValue,
    setWeightValue,
    weightUnit,
    setWeightUnit,
    isLoading,
    error,
    handleSubmit,
  } = useHeightWeight({ open, onClose, onSave })


  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Height and weight"
      testIdPrefix="height-weight-modal"
      size="medium"
    >
      {isLoading ? (
        <div id="height-weight-loading" data-testid="height-weight-loading" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
          <LoadingSpinner size="medium" text="Loading your data..." />
        </div>
      ) : (
        <form onSubmit={handleSubmit} id="height-weight-form" data-testid="height-weight-form">
          <p style={{ fontSize: 24, fontWeight: 800, margin: '0 0 20px 0', color: 'var(--color-text)' }}>What's your current height and weight?</p>
          
          <ErrorMessage message={error || ''} testId="height-weight-error" />
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {/* Height input */}
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontWeight: 600, 
                    marginBottom: 8,
                    fontSize: 'var(--font-sm)',
                    color: 'var(--color-text)'
                  }}>
                    Height
                  </label>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <input
                      id="height-input"
                      data-testid="height-input"
                      type="number"
                      value={heightValue}
                      onChange={(e) => setHeightValue(e.target.value)}
                      placeholder="Enter your height"
                      className="input"
                      style={{ 
                        flex: 1,
                        padding: '12px',
                        fontSize: 'var(--font-md)',
                        background: 'var(--color-surface)',
                        color: 'var(--color-text)',
                        border: '1px solid var(--color-border)'
                      }}
                      step="0.1"
                    />
                    <ToggleButtonGroup
                      options={['cm', 'ft'] as const}
                      value={heightUnit}
                      onChange={setHeightUnit}
                      testIdPrefix="height-unit"
                    />
                  </div>
                </div>
                
                {/* Weight input */}
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontWeight: 600, 
                    marginBottom: 8,
                    fontSize: 'var(--font-sm)',
                    color: 'var(--color-text)'
                  }}>
                    Weight
                  </label>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <input
                      id="weight-input"
                      data-testid="weight-input"
                      type="number"
                      value={weightValue}
                      onChange={(e) => setWeightValue(e.target.value)}
                      placeholder="Enter your weight"
                      className="input"
                      style={{ 
                        flex: 1,
                        padding: '12px',
                        fontSize: 'var(--font-md)',
                        background: 'var(--color-surface)',
                        color: 'var(--color-text)',
                        border: '1px solid var(--color-border)'
                      }}
                      step="0.1"
                    />
                    <ToggleButtonGroup
                      options={['kg', 'lb'] as const}
                      value={weightUnit}
                      onChange={setWeightUnit}
                      testIdPrefix="weight-unit"
                    />
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 28, gap: 12 }}>
                <button
                  id="height-weight-cancel"
                  data-testid="height-weight-cancel"
                  type="button"
                  onClick={onClose}
                  className="btn"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 28px',
                  }}
                >
                  Cancel
                </button>
                <button
                  id="height-weight-save"
                  data-testid="height-weight-save"
                  type="submit"
                  className="btn btn-primary"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 28px',
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? <LoadingSpinner size="small" text="Saving..." /> : 'Save'}
                </button>
              </div>
        </form>
      )}
    </BaseModal>
  );
}