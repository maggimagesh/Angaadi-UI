import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useUIStore } from '../store/ui'
import { Footer } from '../components/Footer'
import type { FitAttribute, UserFitAttribute } from '../api/fitAttributes'
import HeightWeightModal from '../components/HeightWeightModal'
import AgeGroupModal from '../components/AgeGroupModal'
import FitAttributesModal from '../components/FitAttributesModal'
import ShoesModal from '../components/ShoesModal'
import type { ShoeSelection } from '../hooks/useShoes'
import ConfirmDialog from '../components/ConfirmDialog'
import ProfileActionButtons from '../components/ProfileActionButtons'
import LoadingSpinner from '../components/LoadingSpinner'
import { useProfile } from '../hooks/useProfile'
import { usePreferredDepartment, type PreferredDepartmentRowProps, type GenderOption } from '../hooks/usePreferredDepartment'

export default function ProfilePage() {
  const {
    profileName,
    profileEmail,
    preferredDepartment,
    setPreferredDepartment,
    heightWeight,
    heightWeightModalOpen,
    setHeightWeightModalOpen,
    heightWeightClearOpen,
    setHeightWeightClearOpen,
    ageGroup,
    ageGroupId,
    ageGroupModalOpen,
    setAgeGroupModalOpen,
    ageGroupClearOpen,
    setAgeGroupClearOpen,
    allAgeGroups,
    ageGroupsError,
    allFitAttributes,
    userFitAttributes,
    fitAttributesLastUpdated,
    fitAttributesModalOpen,
    setFitAttributesModalOpen,
    fitAttributesModalCategory,
    setFitAttributesModalCategory,
    fitAttributesClearOpen,
    setFitAttributesClearOpen,
    fitAttributesLoading,
    userFitAttributesLoading,
    fitAttributesError,
    allShoeSizes,
    shoeWidths,
    shoesPreference,
    shoesModalOpen,
    setShoesModalOpen,
    shoeSizesLoading,
    shoeSizesError,
    shoesPreferenceLoading,
    shoesClearOpen,
    setShoesClearOpen,
    preferredDeptLoading,
    heightWeightLoading,
    ageGroupLoading,
    ageGroupsLoading,
    saveHeightWeightData,
    clearHeightWeightData,
    saveAgeGroupData,
    clearAgeGroupData,
    saveFitAttributesData,
    clearFitAttributesData,
    saveShoeSize,
    clearShoeSize,
  } = useProfile()


  return (
    <main className="app-main" id="profile-page" data-testid="profile-page">
      <div className="profile-layout">
        <aside className="profile-rail" aria-label="Profile sections">
          <div className="profile-identity" id="profile-header" data-testid="profile-header">
            <div
              id="profile-avatar"
              data-testid="profile-avatar"
              className="grayscale"
              style={{ width: 40, height: 40, background: 'var(--color-neutral-300)', marginBottom: 10 }}
              aria-hidden="true"
            />
            <div className="n" id="profile-name" data-testid="profile-name">{profileName}</div>
            {profileEmail && (
              <div className="e" id="profile-email" data-testid="profile-email">{profileEmail}</div>
            )}
          </div>

          <nav className="profile-nav">
            <span className="profile-nav-item is-active" aria-current="page">Profile &amp; fit</span>
            <Link className="profile-nav-item" to="/orders">Your orders</Link>
            <Link className="profile-nav-item" to="/wishlist">Wishlist</Link>
            <Link className="profile-nav-item" to="/compare">Compare</Link>
            <Link className="profile-nav-item" to="/cart">Cart</Link>
            <Link className="profile-nav-item is-signout" to="/login">Sign out</Link>
          </nav>
        </aside>

        <div className="profile-pane" role="region" aria-label="Profile preferences" id="profile-preferences" data-testid="profile-preferences">
          <div className="profile-pane-head">
            <h1>Profile &amp; fit</h1>
            <p>
              <span id="profile-tab-clothing" data-testid="profile-tab-clothing">Clothing and shoes</span>
              {' — '}
              <span id="profile-tab-subtitle" data-testid="profile-tab-subtitle">size, fit and price</span>.
              These drive size recommendations on wearables and accessories.
            </p>
          </div>

          <section className="profile-section" aria-label="About you">
            <h2>About you</h2>
            <div className="attr-list">
              <PreferredDepartmentRow
                value={preferredDepartment}
                onChange={(val) => setPreferredDepartment(val)}
                onClear={() => setPreferredDepartment(null)}
                loading={preferredDeptLoading}
              />
              <HeightWeightRow
                value={heightWeight}
                onAdd={() => setHeightWeightModalOpen(true)}
                onUpdate={() => setHeightWeightModalOpen(true)}
                onClear={() => setHeightWeightClearOpen(true)}
                loading={heightWeightLoading}
              />
              <AgeGroupRow
                value={ageGroup}
                onAdd={() => setAgeGroupModalOpen(true)}
                onUpdate={() => setAgeGroupModalOpen(true)}
                onClear={() => setAgeGroupClearOpen(true)}
                loading={ageGroupLoading}
              />
            </div>
          </section>

          <section className="profile-section" aria-label="Department preferences" id="dept-preferences-section" data-testid="dept-preferences-section">
            <h2 id="dept-preferences-title" data-testid="dept-preferences-title">Department preferences</h2>
            <p id="dept-preferences-subtitle" data-testid="dept-preferences-subtitle" style={{marginTop:-8, marginBottom:16, fontSize:13, color:'var(--color-neutral-700)'}}>Share preferences for each department to get better recommendations when you shop there.</p>

            <div className="attr-list">
              <FitAttributesRow
                category="womens"
                fitAttributes={allFitAttributes}
                userFitAttributes={userFitAttributes}
                lastUpdated={fitAttributesLastUpdated}
                loading={fitAttributesLoading || userFitAttributesLoading}
                onAdd={() => { setFitAttributesModalCategory('womens'); setFitAttributesModalOpen(true); }}
                onUpdate={() => { setFitAttributesModalCategory('womens'); setFitAttributesModalOpen(true); }}
                onClear={() => setFitAttributesClearOpen(true)}
              />
              <ShoesRow
                value={shoesPreference}
                loading={shoesPreferenceLoading}
                onAdd={() => {
                  console.log('Opening shoes modal, allShoeSizes:', allShoeSizes);
                  setShoesModalOpen(true);
                }}
                onUpdate={() => {
                  console.log('Updating shoes modal');
                  setShoesModalOpen(true);
                }}
                onClear={() => setShoesClearOpen(true)}
              />
            </div>
          </section>

          <section className="profile-section" aria-label="Interests" id="interests-section" data-testid="interests-section">
            <h2 id="interests-title" data-testid="interests-title">Interests</h2>
            <div id="interests-tags" data-testid="interests-tags" style={{display:'flex', flexWrap:'wrap', gap:8}}>
              {['Skin Care','Storage & Organization','Interior Design','Dorm Essentials','Hair Care and Styling','Babies and Toddlers','Baking','Women\'s Attire','Men\'s Attire','Party Planning'].map(tag => (
                <button key={tag} id={`interest-${tag.toLowerCase().replace(/[\s&']/g, '-')}`} data-testid={`interest-${tag.toLowerCase().replace(/[\s&']/g, '-')}`} className="btn btn-secondary" aria-label={`Add interest ${tag}`}>+ {tag}</button>
              ))}
            </div>
            <div style={{marginTop:16}}>
              <button id="interests-save" data-testid="interests-save" className="btn btn-primary">Save</button>
            </div>
          </section>
        </div>
      </div>

      {heightWeightModalOpen && (
        <HeightWeightModal
          open={heightWeightModalOpen}
          onClose={() => setHeightWeightModalOpen(false)}
          onSave={saveHeightWeightData}
        />
      )}

      <ConfirmDialog
        open={heightWeightClearOpen}
        testIdPrefix="confirm-clear-height-weight"
        onCancel={() => setHeightWeightClearOpen(false)}
        onConfirm={async () => {
          const ok = await clearHeightWeightData();
          if (ok) {
            try {
              const { openSuccessWithDuration } = useUIStore.getState();
              openSuccessWithDuration('Height and weight removed successfully', 4000);
            } catch {}
          }
          setHeightWeightClearOpen(false);
        }}
      />

      {ageGroupModalOpen && (
        <AgeGroupModal
          open={ageGroupModalOpen}
          onClose={() => setAgeGroupModalOpen(false)}
          onSave={async (selectedAgeGroupId) => {
            const success = await saveAgeGroupData(selectedAgeGroupId);
            if (success) {
              setAgeGroupModalOpen(false);
            }
          }}
          currentAgeGroupId={ageGroupId}
          ageGroups={allAgeGroups}
          loading={ageGroupsLoading}
          error={ageGroupsError}
        />
      )}

      <ConfirmDialog
        open={ageGroupClearOpen}
        testIdPrefix="confirm-clear-age-group"
        onCancel={() => setAgeGroupClearOpen(false)}
        onConfirm={async () => {
          const ok = await clearAgeGroupData();
          if (ok) {
            try {
              const { openSuccessWithDuration } = useUIStore.getState();
              openSuccessWithDuration('Age group has been removed successfully', 4000);
            } catch {}
          }
          setAgeGroupClearOpen(false);
        }}
      />

      {fitAttributesModalOpen && (
        <FitAttributesModal
          open={fitAttributesModalOpen}
          onClose={() => setFitAttributesModalOpen(false)}
          onSave={saveFitAttributesData}
          category={fitAttributesModalCategory}
          fitAttributes={allFitAttributes}
          currentValues={userFitAttributes.filter(ua => {
            const attr = allFitAttributes.find(a => a.id === ua.fitAttributeId);
            return attr?.category === fitAttributesModalCategory;
          })}
          loading={fitAttributesLoading}
          error={fitAttributesError}
        />
      )}

      <ConfirmDialog
        open={fitAttributesClearOpen}
        testIdPrefix="confirm-clear-fit-attributes"
        onCancel={() => setFitAttributesClearOpen(false)}
        onConfirm={async () => {
          const ok = await clearFitAttributesData();
          if (ok) {
            try {
              const { openSuccessWithDuration } = useUIStore.getState();
              openSuccessWithDuration('Fit attributes have been removed successfully', 4000);
            } catch {}
          }
          setFitAttributesClearOpen(false);
        }}
      />

      {shoesModalOpen && (
        <ShoesModal
          open={shoesModalOpen}
          onClose={() => {
            console.log('Closing shoes modal');
            setShoesModalOpen(false);
          }}
          onSave={(selection) => {
            console.log('Saving shoe size:', selection);
            saveShoeSize(selection);
          }}
          initialValue={shoesPreference || undefined}
          shoeSizes={allShoeSizes || []}
          widths={shoeWidths || []}
          loading={shoeSizesLoading}
          error={shoeSizesError || undefined}
        />
      )}

      <ConfirmDialog
        open={shoesClearOpen}
        testIdPrefix="confirm-clear-shoes"
        onCancel={() => setShoesClearOpen(false)}
        onConfirm={async () => {
          try {
            const ok = await clearShoeSize();
            if (!ok) {
              console.warn('Failed to clear shoe size preference');
            }
          } catch (error) {
            console.error('Unexpected error clearing shoe size:', error);
          } finally {
            setShoesClearOpen(false);
          }
        }}
      />

      <Footer />
    </main>
  )
}

type FitAttributesRowProps = {
  category: 'mens' | 'womens';
  fitAttributes: FitAttribute[];
  userFitAttributes: UserFitAttribute[];
  lastUpdated?: string | null;
  loading?: boolean;
  onAdd: () => void;
  onUpdate: () => void;
  onClear: () => void;
}

function FitAttributesRow({ 
  category, 
  fitAttributes, 
  userFitAttributes,
  lastUpdated = null,
  loading = false, 
  onAdd, 
  onUpdate,
  onClear 
}: FitAttributesRowProps) {
  const [expanded, setExpanded] = useState<boolean>(false);
  
  // Filter user attributes for the current category
  const userCategoryAttributes = userFitAttributes.filter(ua => {
    const attr = fitAttributes.find(a => a.id === ua.fitAttributeId);
    return attr?.category === category;
  });

  // Check if user has any fit attributes for this category
  const hasAttributes = userCategoryAttributes.length > 0;

  const handleUpdate = () => {
    if (hasAttributes) {
      onUpdate();
    } else {
      onAdd();
    }
  };

  // Get display text for attributes
  const getDisplayText = () => {
    if (!hasAttributes) return '--';
    
    // Sort by display order
    const sortedUserAttrs = [...userCategoryAttributes].sort((a, b) => {
      const attrA = fitAttributes.find(fa => fa.id === a.fitAttributeId);
      const attrB = fitAttributes.find(fa => fa.id === b.fitAttributeId);
      return (attrA?.displayOrder || 0) - (attrB?.displayOrder || 0);
    });

    // Show all attributes in collapsed view with ellipsis if needed
    const text = sortedUserAttrs.map(ua => {
      const attr = fitAttributes.find(fa => fa.id === ua.fitAttributeId);
      return `${attr?.name}: ${ua.value}`;
    }).join(', ');
    
    // Truncate if too long
    if (text.length > 80) {
      return text.substring(0, 77) + '...';
    }
    return text;
  };

  // Format last updated date
  const formatLastUpdated = () => {
    if (!lastUpdated) return '';
    
    try {
      const date = new Date(lastUpdated);
      const month = date.toLocaleDateString('en-US', { month: 'short' });
      const day = date.getDate();
      const year = date.getFullYear();
      return `Last updated on ${month} ${day}, ${year}`;
    } catch (e) {
      return '';
    }
  };

  return (
    <div id="fit-attributes-row" data-testid="fit-attributes-row">
      <div
        style={{display:'grid', gridTemplateColumns:'240px 1fr auto', gap:12, alignItems:'center', padding:'12px 0'}}
      >
        <div id="fit-attributes-label" data-testid="fit-attributes-label" style={{fontWeight:600, color: 'var(--color-text)'}}>Fit attributes</div>
        <div id="fit-attributes-value" data-testid="fit-attributes-value" style={{opacity: hasAttributes ? 1 : 0.7, color: 'var(--color-text)', fontSize: '14px'}}>
          {loading ? (
            <LoadingSpinner size="small" text="Loading..." />
          ) : getDisplayText()}
        </div>
        <button
          id="fit-attributes-toggle"
          data-testid="fit-attributes-toggle"
          className="btn"
          aria-expanded={expanded}
          aria-controls="fit-attributes-panel"
          onClick={() => setExpanded(v => !v)}
          style={{ color: 'var(--color-text)' }}
          disabled={loading}
        >
          {expanded ? '▴' : '▾'}
        </button>
      </div>

      {expanded && (
        <div id="fit-attributes-panel" data-testid="fit-attributes-panel" style={{padding:'0 0 12px 0', display: 'flex', flexDirection: 'column', gap: 12}}>
          {loading ? (
            <LoadingSpinner size="small" text="Loading..." />
          ) : !hasAttributes ? (
            <>
              <div style={{ color: 'var(--color-text)', opacity: 0.8 }}>No fit attributes saved yet.</div>
              <ProfileActionButtons
                onUpdate={handleUpdate}
                onClear={onClear}
                updateLabel="Add"
                disableUpdate={loading}
                disableClear
                testIdPrefix="fit-attributes"
              />
            </>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {userCategoryAttributes
                  .sort((a, b) => {
                    const attrA = fitAttributes.find(fa => fa.id === a.fitAttributeId);
                    const attrB = fitAttributes.find(fa => fa.id === b.fitAttributeId);
                    return (attrA?.displayOrder || 0) - (attrB?.displayOrder || 0);
                  })
                  .map(ua => {
                    const attr = fitAttributes.find(fa => fa.id === ua.fitAttributeId);
                    return (
                      <div key={ua.id} style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 8, fontSize: 14 }}>
                        <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{attr?.name}:</span>
                        <span style={{ color: 'var(--color-text)' }}>{ua.value}</span>
                      </div>
                    );
                  })}
              </div>
              <ProfileActionButtons
                onUpdate={handleUpdate}
                onClear={onClear}
                updateLabel="Update"
                disableUpdate={loading}
                disableClear={loading}
                testIdPrefix="fit-attributes"
              >
                {lastUpdated && (
                  <span style={{ fontSize: 14, color: 'var(--color-text)', opacity: 0.7, marginLeft: 8 }}>
                    {formatLastUpdated()}
                  </span>
                )}
              </ProfileActionButtons>
            </>
          )}
        </div>
      )}
    </div>
  );
}

type ShoesRowProps = {
  value: (ShoeSelection & { updatedAt: string | null }) | null;
  loading?: boolean;
  onAdd: () => void;
  onUpdate: () => void;
  onClear: () => void;
}

function ShoesRow({ value, loading = false, onAdd, onUpdate, onClear }: ShoesRowProps) {
  const [expanded, setExpanded] = useState<boolean>(false);
  const handleUpdate = () => {
    if (value) {
      onUpdate();
    } else {
      onAdd();
    }
  };

  const formatLastUpdated = (dateString: string | null | undefined) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return '';
    }
  };

  return (
    <div id="shoes-row" data-testid="shoes-row">
      <div
        style={{display:'grid', gridTemplateColumns:'240px 1fr auto', gap:12, alignItems:'center', padding:'12px 0'}}
      >
        <div id="shoes-label" data-testid="shoes-label" style={{fontWeight:600, color:'var(--color-text)'}}>Shoes</div>
        <div id="shoes-value" data-testid="shoes-value" style={{opacity: value ? 1 : 0.7, color:'var(--color-text)'}}>
          {loading ? (
            <LoadingSpinner size="small" text="Loading..." />
          ) : value ? `${value.size} / ${value.width}` : '--'}
        </div>
        <button
          id="shoes-toggle"
          data-testid="shoes-toggle"
          className="btn"
          aria-expanded={expanded}
          aria-controls="shoes-panel"
          onClick={() => setExpanded(v => !v)}
          style={{ color: 'var(--color-text)' }}
          disabled={loading}
        >
          {expanded ? '▴' : '▾'}
        </button>
      </div>

      {expanded && (
        <div id="shoes-panel" data-testid="shoes-panel" style={{padding:'0 0 12px 0', display: 'flex', flexDirection: 'column', gap: 12}}>
          {loading ? (
            <LoadingSpinner size="small" text="Loading shoe preference..." />
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: value ? 'auto 1fr' : '1fr', gap: 8, alignItems: 'center' }}>
                {value ? (
                  <>
                    <span style={{fontWeight:600, color:'var(--color-text)'}}>Shoes:</span>
                    <span id="shoes-display" data-testid="shoes-display" style={{fontSize:18, fontWeight:700, color:'var(--color-text)'}}>
                      {value.size} / {value.width}
                    </span>
                  </>
                ) : (
                  <span style={{ color: 'var(--color-text)', opacity: 0.8 }}>No shoe preference saved yet.</span>
                )}
              </div>
              <ProfileActionButtons
                onUpdate={handleUpdate}
                onClear={onClear}
                updateLabel={value ? 'Update' : 'Add'}
                disableUpdate={loading}
                disableClear={!value || loading}
                testIdPrefix="shoes"
              >
                {value?.updatedAt && (
                  <span style={{fontSize:14, color:'var(--color-text)', opacity:0.7, marginLeft:8}}>
                    Last updated on {formatLastUpdated(value.updatedAt)}
                  </span>
                )}
              </ProfileActionButtons>
            </>
          )}
        </div>
      )}
    </div>
  );
}

type HeightWeightRowProps = {
  value: { height: string; weight: string } | null;
  onAdd: () => void;
  onUpdate: () => void;
  onClear: () => void;
  loading?: boolean;
}

function HeightWeightRow({ value, onAdd, onUpdate, onClear, loading = false }: HeightWeightRowProps) {
  const [expanded, setExpanded] = useState<boolean>(false);

  const handleUpdate = () => {
    if (value) {
      onUpdate();
    } else {
      onAdd();
    }
  };
  
  return (
    <div id="height-weight-row" data-testid="height-weight-row">
      <div
        style={{display:'grid', gridTemplateColumns:'240px 1fr auto', gap:12, alignItems:'center', padding:'12px 0'}}
      >
        <div id="height-weight-label" data-testid="height-weight-label" style={{fontWeight:600, color: 'var(--color-text)'}}>Height and weight</div>
        <div id="height-weight-value" data-testid="height-weight-value" style={{opacity: value ? 1 : 0.7, color: 'var(--color-text)'}}>
          {loading ? (
            <LoadingSpinner size="small" text="Loading..." />
          ) : value ? `${value.height} | ${value.weight}` : '--'}
        </div>
        <button
          id="height-weight-toggle"
          data-testid="height-weight-toggle"
          className="btn"
          aria-expanded={expanded}
          aria-controls="height-weight-panel"
          onClick={() => setExpanded(v => !v)}
          style={{ color: 'var(--color-text)' }}
          disabled={loading}
        >
          {expanded ? '▴' : '▾'}
        </button>
      </div>

      {expanded && (
        <div id="height-weight-panel" data-testid="height-weight-panel" style={{padding:'0 0 12px 0', display: 'flex', flexDirection: 'column', gap: 12}}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span
              id="height-weight-display"
              data-testid="height-weight-display"
              style={{ fontSize: value ? 22 : 16, fontWeight: value ? 800 : 500, color: 'var(--color-text)' }}
            >
              {value ? `${value.height} | ${value.weight}` : 'No height and weight saved yet'}
            </span>
          </div>
          <ProfileActionButtons
            onUpdate={handleUpdate}
            onClear={onClear}
            updateLabel={value ? 'Update' : 'Add'}
            disableUpdate={loading}
            disableClear={!value || loading}
            testIdPrefix="height-weight"
          />
        </div>
      )}
    </div>
  );
}

type AgeGroupRowProps = {
  value: string | null;
  onAdd: () => void;
  onUpdate: () => void;
  onClear: () => void;
  loading?: boolean;
}

function AgeGroupRow({ value, onAdd, onUpdate, onClear, loading = false }: AgeGroupRowProps) {
  const [expanded, setExpanded] = useState<boolean>(false);

  const handleUpdate = () => {
    if (value) {
      onUpdate();
    } else {
      onAdd();
    }
  };
  
  return (
    <div id="age-group-row" data-testid="age-group-row">
      <div
        style={{display:'grid', gridTemplateColumns:'240px 1fr auto', gap:12, alignItems:'center', padding:'12px 0'}}
      >
        <div id="age-group-label" data-testid="age-group-label" style={{fontWeight:600, color: 'var(--color-text)'}}>Age group</div>
        <div id="age-group-value" data-testid="age-group-value" style={{opacity: value ? 1 : 0.7, color: 'var(--color-text)'}}>
          {loading ? (
            <LoadingSpinner size="small" text="Loading..." />
          ) : value || '--'}
        </div>
        <button
          id="age-group-toggle"
          data-testid="age-group-toggle"
          className="btn"
          aria-expanded={expanded}
          aria-controls="age-group-panel"
          onClick={() => setExpanded(v => !v)}
          style={{ color: 'var(--color-text)' }}
          disabled={loading}
        >
          {expanded ? '▴' : '▾'}
        </button>
      </div>

      {expanded && (
        <div id="age-group-panel" data-testid="age-group-panel" style={{padding:'0 0 12px 0', display: 'flex', flexDirection: 'column', gap: 12}}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span
              id="age-group-display"
              data-testid="age-group-display"
              style={{ fontSize: value ? 22 : 16, fontWeight: value ? 800 : 500, color: 'var(--color-text)' }}
            >
              {value ?? 'No age group selected yet'}
            </span>
          </div>
          <ProfileActionButtons
            onUpdate={handleUpdate}
            onClear={onClear}
            updateLabel={value ? 'Update' : 'Add'}
            disableUpdate={loading}
            disableClear={!value || loading}
            testIdPrefix="age-group"
          />
        </div>
      )}
    </div>
  );
}

function PreferredDepartmentRow({ value, onChange, onClear, loading = false }: PreferredDepartmentRowProps) {
  const {
    expanded,
    setExpanded,
    pickerOpen,
    setPickerOpen,
    clearOpen,
    setClearOpen,
    optionsLoading,
    optionsError,
    options,
    openPickerAndLoad,
    savePreferred,
    clearPreferred,
  } = usePreferredDepartment({ onChange, onClear })


  return (
    <div id="pref-dept-row" data-testid="pref-dept-row">
      <div
        style={{display:'grid', gridTemplateColumns:'240px 1fr auto', gap:12, alignItems:'center', padding:'12px 0'}}
      >
        <div id="pref-dept-label" data-testid="pref-dept-label" style={{fontWeight:600}}>Preferred department</div>
        <div id="pref-dept-value" data-testid="pref-dept-value" style={{opacity: value ? 1 : 0.7}}>
          {loading ? (
            <LoadingSpinner size="small" text="Loading..." />
          ) : value ?? '--'}
        </div>
        <button
          id="pref-dept-toggle"
          data-testid="pref-dept-toggle"
          className="btn"
          aria-expanded={expanded}
          aria-controls="pref-dept-panel"
          onClick={() => setExpanded(v => !v)}
          disabled={loading}
        >
          {expanded ? '▴' : '▾'}
        </button>
      </div>

      {expanded && (
        <div id="pref-dept-panel" data-testid="pref-dept-panel" style={{padding:'0 0 12px 0', display: 'flex', flexDirection: 'column', gap: 12}}>
          <div id="pref-dept-display" data-testid="pref-dept-display" style={{fontSize: value ? 22 : 16, fontWeight: value ? 800 : 500}}>
            {value ?? 'No preferred department selected yet'}
          </div>
          <ProfileActionButtons
            onUpdate={openPickerAndLoad}
            onClear={() => setClearOpen(true)}
            updateLabel={value ? 'Update' : 'Add'}
            disableUpdate={loading}
            disableClear={!value || loading}
            testIdPrefix="pref-dept"
          />
        </div>
      )}

      {pickerOpen && (
        <DeptPickerModal
          current={value}
          options={options}
          loading={optionsLoading}
          error={optionsError}
          onClose={() => setPickerOpen(false)}
          onSave={async (opt: GenderOption) => {
            await savePreferred(opt)
          }}
        />
      )}

      <ConfirmDialog
        open={clearOpen}
        testIdPrefix="confirm-clear"
        onCancel={() => setClearOpen(false)}
        onConfirm={async () => {
          const ok = await clearPreferred()
          if (ok) {
            onClear()
            try {
              const resJson = { message: 'The gender has been removed successfully' }
              const { openSuccessWithDuration } = await import('../store/ui').then(m => ({ openSuccessWithDuration: m.useUIStore.getState().openSuccessWithDuration }))
              openSuccessWithDuration(resJson.message, 4000)
            } catch {}
          }
          setClearOpen(false)
        }}
      />
    </div>
  )
}

function DeptPickerModal({ current, options, loading, error, onClose, onSave }: { current: string | null; options: { id: string; label: string }[] | null; loading: boolean; error: string | null; onClose: () => void; onSave: (opt: { id: string; label: string }) => void }) {
  const [choice, setChoice] = useState<{ id: string; label: string } | null>(null)
  // Preselect previously chosen option by label
  useEffect(() => {
    if (!choice && current && Array.isArray(options)) {
      const found = options.find(o => String(o.label).toLowerCase() === String(current).toLowerCase()) || null
      if (found) setChoice(found)
    }
  }, [options, current, choice])
  const isDirty = choice !== null && (choice?.label !== current)
  return (
    <div role="dialog" aria-modal="true" aria-label="Preferred Department" id="dept-picker-modal" data-testid="dept-picker-modal" style={{position:'fixed', inset:0, background:'color-mix(in srgb, var(--color-text) 50%, transparent)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:60, padding:20}}>
      <div
        className="card"
        data-testid="dept-picker-modal-content"
        style={{
          background:'var(--color-card)',
          color:'var(--color-text)',
          padding:0,
          minWidth:520,
          maxWidth:'90vw',
          position:'relative',
          borderRadius: 'var(--radius-md)',
          overflow:'hidden'
        }}
      >
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 20px', background:'var(--color-surface)', borderBottom:'1px solid var(--color-border)'}}>
          <h3 id="dept-picker-title" data-testid="dept-picker-title" style={{margin:0, fontWeight:800, color:'var(--color-text)'}}>Preferred department</h3>
          <button
            id="dept-picker-close"
            data-testid="dept-picker-close"
            aria-label="Close"
            onClick={onClose}
            style={{
              width:40,
              height:40,
              borderRadius: 'var(--radius-md)',
              background:'var(--color-card)',
              color:'var(--color-text)',
              border:'1px solid var(--color-border)',
              cursor:'pointer',
              display:'flex',
              alignItems:'center',
              justifyContent:'center',
              fontSize:18
            }}
          >
            ×
          </button>
        </div>
        <div style={{padding:24, background:'var(--color-card)'}}>
          <p style={{fontSize:24, fontWeight:800, margin:'0 0 16px 0', color:'var(--color-text)'}}>Which department do you typically shop in?</p>
          {loading ? (
            <div id="dept-picker-loading" data-testid="dept-picker-loading">Loading…</div>
          ) : error ? (
            <div id="dept-picker-error" data-testid="dept-picker-error" style={{color:'var(--color-danger)'}}>Failed to load options</div>
          ) : (
            <div id="dept-picker-options" data-testid="dept-picker-options" style={{display:'flex', gap:12, flexWrap:'wrap'}}>
              {(options ?? []).map((opt) => {
                const isSelected = choice?.id === opt.id
                return (
                  <button
                    key={opt.id}
                    id={`dept-option-${opt.id}`}
                    data-testid={`dept-option-${opt.id}`}
                    onClick={() => setChoice(opt)}
                    style={{
                      borderRadius: 'var(--radius-md)',
                      padding:'12px 20px',
                      background: isSelected ? 'var(--color-primary)' : 'var(--color-surface)',
                      color: isSelected ? 'var(--color-on-primary)' : 'var(--color-text)',
                      border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      fontWeight:700,
                      transition:'all 0.2s ease',
                    }}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          )}
          <div style={{display:'flex', justifyContent:'flex-end', marginTop:28}}>
            <button
              id="dept-picker-save"
              data-testid="dept-picker-save"
              onClick={() => { if (choice) { onSave(choice) } }}
              disabled={!isDirty}
              className="btn btn-primary"
              style={{
                borderRadius: 'var(--radius-md)',
                padding:'10px 28px',
                cursor: isDirty ? 'pointer' : 'not-allowed',
                opacity: isDirty ? 1 : 0.6,
              }}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}



