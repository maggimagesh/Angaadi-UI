import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { AgeGroup } from '../api/ageGroup'
import type { FitAttribute } from '../api/fitAttributes'
import { useFitAttributes, type FitAttributesModalProps } from '../hooks/useFitAttributes'
import { useHeightWeight, type HeightWeightModalProps } from '../hooks/useHeightWeight'
import { usePreferredDepartment } from '../hooks/usePreferredDepartment'
import { useProfile } from '../hooks/useProfile'
import { useShoes, type ShoesModalProps } from '../hooks/useShoes'
import { useSignOut } from '../hooks/useSignOut'
import { useUIStore } from '../store/ui'
import { formatTrackingDate } from '../lib/orderStatus'
import { db, tid } from './names'
import { Btn, Confirm, Field, Head, Page, Problem, Seg, Sheet, Wait, Win } from './ui'

/** One saved preference: what it is now, and the two things you can do about it. */
function Row({
  prefix,
  title,
  value,
  updated,
  loading,
  onEdit,
  onClear,
}: {
  prefix: string
  title: string
  value: string | null
  updated?: string | null
  loading: boolean
  onEdit: () => void
  onClear: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div {...tid(`${prefix}-row`)} className={db('pref')}>
      <button
        type="button"
        {...tid(`${prefix}-toggle`)}
        aria-expanded={open}
        aria-controls={`${prefix}-panel`}
        disabled={loading}
        onClick={() => setOpen(!open)}
      >
        <span>
          <span className={db('b')} {...tid(`${prefix}-label`)}>
            {title}
          </span>
          <br />
          <span className={db('m')} {...tid(`${prefix}-value`)}>
            {loading ? 'Loading' : (value ?? 'Not set yet')}
          </span>
        </span>
        <span className={db('chev')} aria-hidden="true" />
      </button>
      {open ? (
        <div {...tid(`${prefix}-panel`)} className={db('stack')}>
          <p {...tid(`${prefix}-display`)}>{value ?? 'Nothing saved yet.'}</p>
          {updated ? <p className={db('m')}>Last updated {formatTrackingDate(updated)}</p> : null}
          <div className={db('row')}>
            <Btn go {...tid(`${prefix}-update`)} disabled={loading} onClick={onEdit}>
              {value ? 'Change' : 'Add'}
            </Btn>
            <Btn {...tid(`${prefix}-clear`)} disabled={!value || loading} onClick={onClear}>
              Clear
            </Btn>
          </div>
        </div>
      ) : null}
    </div>
  )
}

const Chip = ({
  id,
  on,
  onClick,
  children,
}: {
  id: string
  on: boolean
  onClick: () => void
  children: ReactNode
}) => (
  <button type="button" className={db('chip')} {...tid(id)} aria-pressed={on} onClick={onClick}>
    {children}
  </button>
)

function DepartmentRow({
  value,
  loading,
  onChange,
  onClear,
}: {
  value: string | null
  loading: boolean
  onChange: (v: string | null) => void
  onClear: () => void
}) {
  const d = usePreferredDepartment({ onChange, onClear })
  const [choice, setChoice] = useState<(typeof d.options)[number] | null>(null)
  const picked = choice ?? d.options.find((o) => o.label.toLowerCase() === value?.toLowerCase()) ?? null
  const close = () => {
    setChoice(null)
    d.setPickerOpen(false)
  }
  return (
    <>
      <Row
        prefix="pref-dept"
        title="Preferred department"
        value={value}
        loading={loading}
        onEdit={d.openPickerAndLoad}
        onClear={() => d.setClearOpen(true)}
      />
      {d.pickerOpen ? (
        <Sheet
          title="Preferred department"
          onClose={close}
          id="dept-picker-modal"
          contentId="dept-picker-modal-content"
          titleId="dept-picker-title"
          closeId="dept-picker-close"
        >
          <p>Which department do you usually shop in?</p>
          {d.optionsLoading ? (
            <div {...tid('dept-picker-loading')}>
              <Wait text="Loading the choices" />
            </div>
          ) : (
            <>
              {d.optionsError ? <Problem {...tid('dept-picker-error')}>{d.optionsError}</Problem> : null}
              <div className={db('chips')} {...tid('dept-picker-options')}>
                {d.options.map((o) => (
                  <Chip
                    key={o.id}
                    id={`dept-option-${o.id}`}
                    on={picked?.id === o.id}
                    onClick={() => setChoice(o)}
                  >
                    {o.label}
                  </Chip>
                ))}
              </div>
            </>
          )}
          <div>
            <Btn
              go
              {...tid('dept-picker-save')}
              disabled={!choice || choice.label === value}
              onClick={async () => {
                if (choice && (await d.savePreferred(choice))) setChoice(null)
              }}
            >
              Save
            </Btn>
          </div>
        </Sheet>
      ) : null}
      <Confirm
        open={d.clearOpen}
        prefix="confirm-clear"
        title="Clear your department?"
        onNo={() => d.setClearOpen(false)}
        onYes={async () => {
          if (await d.clearPreferred()) {
            useUIStore.getState().openSuccessWithDuration('Preferred department cleared', 4000)
          }
          d.setClearOpen(false)
        }}
      />
    </>
  )
}

function SizeSheet(props: HeightWeightModalProps) {
  const s = useHeightWeight(props)
  return (
    <Sheet
      title="Height and weight"
      onClose={props.onClose}
      id="height-weight-modal-modal"
      contentId="height-weight-modal-content"
      titleId="height-weight-modal-title"
      closeId="height-weight-modal-close"
    >
      {s.isLoading ? (
        <div {...tid('height-weight-loading')}>
          <Wait text="Loading your numbers" />
        </div>
      ) : (
        <form className={db('stack')} noValidate onSubmit={s.handleSubmit} {...tid('height-weight-form')}>
          {s.error ? <Problem data-testid="height-weight-error">{s.error}</Problem> : null}
          <Field
            id="height-input"
            label="Height"
            type="number"
            step="0.1"
            inputMode="decimal"
            value={s.heightValue}
            onChange={(e) => s.setHeightValue(e.target.value)}
          />
          <Seg
            label="Height unit"
            prefix="height-unit"
            options={
              [
                ['cm', 'cm'],
                ['ft', 'ft'],
              ] as const
            }
            value={s.heightUnit}
            onPick={s.setHeightUnit}
          />
          <Field
            id="weight-input"
            label="Weight"
            type="number"
            step="0.1"
            inputMode="decimal"
            value={s.weightValue}
            onChange={(e) => s.setWeightValue(e.target.value)}
          />
          <Seg
            label="Weight unit"
            prefix="weight-unit"
            options={
              [
                ['kg', 'kg'],
                ['lb', 'lb'],
              ] as const
            }
            value={s.weightUnit}
            onPick={s.setWeightUnit}
          />
          <div className={db('row')}>
            <Btn go type="submit" {...tid('height-weight-save')}>
              Save
            </Btn>
            <Btn {...tid('height-weight-cancel')} onClick={props.onClose}>
              Cancel
            </Btn>
          </div>
        </form>
      )}
    </Sheet>
  )
}

function AgeSheet({
  groups,
  current,
  loading,
  error,
  onClose,
  onSave,
}: {
  groups: AgeGroup[]
  current: string | null
  loading: boolean
  error: string | null
  onClose: () => void
  onSave: (id: string) => void
}) {
  const [choice, setChoice] = useState(current)
  useEffect(() => setChoice(current), [current])
  return (
    <Sheet
      title="Age group"
      onClose={onClose}
      id="age-group-modal-modal"
      contentId="age-group-modal-content"
      titleId="age-group-modal-title"
      closeId="age-group-modal-close"
    >
      {loading ? (
        <div {...tid('age-group-loading')}>
          <Wait text="Loading age groups" />
        </div>
      ) : (
        <>
          {error ? <Problem data-testid="age-group-error">{error}</Problem> : null}
          <div className={db('chips')} {...tid('age-group-options')}>
            {groups.map((g) => (
              <Chip
                key={g.id}
                id={`age-group-option-${g.id}`}
                on={choice === g.id}
                onClick={() => setChoice(g.id)}
              >
                {g.ageRange}
              </Chip>
            ))}
          </div>
          <div>
            <Btn
              go
              {...tid('age-group-save')}
              disabled={!choice || choice === current}
              onClick={() => choice && onSave(choice)}
            >
              Save
            </Btn>
          </div>
        </>
      )}
    </Sheet>
  )
}

function FitSheet(props: FitAttributesModalProps) {
  const f = useFitAttributes(props)
  return (
    <Sheet
      title="Fit attributes"
      onClose={props.onClose}
      id="fit-attributes-modal"
      contentId="fit-attributes-modal-content"
      titleId="fit-attributes-modal-title"
      closeId="fit-attributes-modal-close"
    >
      {props.loading ? (
        <div {...tid('fit-attributes-loading')}>
          <Wait text="Loading the questions" />
        </div>
      ) : props.error ? (
        <Problem {...tid('fit-attributes-error')}>{props.error}</Problem>
      ) : f.sortedAttributes.length === 0 ? (
        <p>There is nothing to answer here yet.</p>
      ) : (
        <>
          <p>How would you describe your fit?</p>
          <div className={db('stack')} {...tid('fit-attributes-grid')}>
            {f.sortedAttributes.map((a) => (
              <div key={a.id} className={db('f')} {...tid(`fit-attr-${a.id}`)}>
                <span>{a.name}</span>
                <div className={db('chips')} role="group" aria-label={a.name}>
                  {f.options.map((o) => (
                    <Chip
                      key={o}
                      id={`fit-attr-${a.id}-${o.toLowerCase()}`}
                      on={f.selectedValues[a.id] === o}
                      onClick={() => f.handleValueChange(a.id, o)}
                    >
                      {o}
                    </Chip>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div>
            <Btn
              go
              {...tid('fit-attributes-save')}
              disabled={!f.isDirty || f.isSaving}
              onClick={() => void f.handleSave()}
            >
              {f.isSaving ? 'Saving' : 'Save'}
            </Btn>
          </div>
        </>
      )}
    </Sheet>
  )
}

function ShoeSheet(props: ShoesModalProps) {
  const s = useShoes(props)
  return (
    <Sheet
      title="Shoes"
      onClose={props.onClose}
      id="shoes-modal"
      contentId="shoes-modal-content"
      titleId="shoes-modal-title"
      closeId="shoes-modal-close"
    >
      {props.loading ? (
        <div {...tid('shoe-size-loading')}>
          <Wait text="Loading shoe sizes" />
        </div>
      ) : props.error ? (
        <Problem {...tid('shoe-size-error')}>{props.error}</Problem>
      ) : props.shoeSizes.length === 0 ? (
        <p>No shoe sizes are available right now.</p>
      ) : (
        <>
          <p>What size shoe do you usually wear?</p>
          <div className={db('f')}>
            <span>Size</span>
            <div className={db('chips')} {...tid('shoe-size-options')}>
              {s.normalizedSizes.map((v) => (
                <Chip
                  key={v}
                  id={`shoe-size-${v.split('.').join('_')}`}
                  on={s.selectedSize === v}
                  onClick={() => s.setSelectedSize(v)}
                >
                  {v}
                </Chip>
              ))}
            </div>
          </div>
          <div className={db('f')}>
            <span>Width</span>
            <div className={db('chips')} {...tid('shoe-width-options')}>
              {props.widths.map((v) => (
                <Chip
                  key={v}
                  id={`shoe-width-${v.toLowerCase()}`}
                  on={s.selectedWidth === v}
                  onClick={() => s.setSelectedWidth(v)}
                >
                  {v}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <Btn
              go
              {...tid('shoes-save')}
              disabled={!s.canSave}
              onClick={() => {
                if (s.selectedSize && s.selectedWidth)
                  props.onSave({ size: s.selectedSize, width: s.selectedWidth })
              }}
            >
              Save
            </Btn>
          </div>
        </>
      )}
    </Sheet>
  )
}

const INTERESTS = [
  'Skin Care',
  'Storage & Organization',
  'Interior Design',
  'Dorm Essentials',
  'Hair Care and Styling',
  'Babies and Toddlers',
  'Baking',
  "Women's Attire",
  "Men's Attire",
  'Party Planning',
]
const INTERESTS_KEY = 'angaadi.daybreak.interests'
const readInterests = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(INTERESTS_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((x) => INTERESTS.includes(x as string)) : []
  } catch {
    return []
  }
}

function Interests() {
  const [on, setOn] = useState(readInterests)
  return (
    <Win
      title={<span {...tid('interests-title')}>Interests</span>}
      aria-label="Interests"
      {...tid('interests-section')}
    >
      <p className={db('m')}>Pick as many as you like. They are kept on this device.</p>
      <div className={db('chips')} {...tid('interests-tags')}>
        {INTERESTS.map((t) => (
          <Chip
            key={t}
            id={`interest-${t.toLowerCase().replace(/[\s&']/g, '-')}`}
            on={on.includes(t)}
            onClick={() => setOn((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))}
          >
            {t}
          </Chip>
        ))}
      </div>
      <div>
        <Btn
          go
          {...tid('interests-save')}
          done="Saved"
          onClick={() => {
            try {
              localStorage.setItem(INTERESTS_KEY, JSON.stringify(on))
            } catch {
              /* private mode */
            }
          }}
        >
          Save
        </Btn>
      </div>
    </Win>
  )
}

export default function Profile() {
  const p = useProfile()
  const signOut = useSignOut()
  const say = (m: string) => useUIStore.getState().openSuccessWithDuration(m, 4000)

  const attribute = (id: string): FitAttribute | undefined => p.allFitAttributes.find((a) => a.id === id)
  const fits = p.userFitAttributes
    .filter((u) => attribute(u.fitAttributeId)?.category === 'womens')
    .sort(
      (a, b) =>
        (attribute(a.fitAttributeId)?.displayOrder ?? 0) - (attribute(b.fitAttributeId)?.displayOrder ?? 0),
    )
    .map((u) => `${attribute(u.fitAttributeId)?.name}: ${u.value}`)

  return (
    <Page {...tid('profile-page')}>
      <Head title="Your settings" />
      <div className={db('g')} style={{ marginTop: 48 }}>
        <aside className={db('c3 stack stick')} aria-label="Profile sections">
          <div {...tid('profile-header')}>
            <p className={db('t')} {...tid('profile-name')}>
              {p.profileName}
            </p>
            {p.profileEmail ? (
              <p className={db('m')} style={{ overflowWrap: 'anywhere' }} {...tid('profile-email')}>
                {p.profileEmail}
              </p>
            ) : null}
          </div>
          <nav className={db('side')} aria-label="Account">
            <Link to="/profile" aria-current="page">
              Profile and fit
            </Link>
            <Link to="/orders">Your orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/compare">Compare</Link>
            <Link to="/cart">Basket</Link>
            <button type="button" onClick={() => void signOut()}>
              Sign out
            </button>
          </nav>
        </aside>

        <div className={db('c9 stack')} style={{ gap: 24 }} {...tid('profile-preferences')}>
          <Win title="About you" aria-label="About you">
            <div>
              <DepartmentRow
                value={p.preferredDepartment}
                loading={p.preferredDeptLoading}
                onChange={p.setPreferredDepartment}
                onClear={() => p.setPreferredDepartment(null)}
              />
              <Row
                prefix="height-weight"
                title="Height and weight"
                value={p.heightWeight ? `${p.heightWeight.height}, ${p.heightWeight.weight}` : null}
                loading={p.heightWeightLoading}
                onEdit={() => p.setHeightWeightModalOpen(true)}
                onClear={() => p.setHeightWeightClearOpen(true)}
              />
              <Row
                prefix="age-group"
                title="Age group"
                value={p.ageGroup}
                loading={p.ageGroupLoading}
                onEdit={() => p.setAgeGroupModalOpen(true)}
                onClear={() => p.setAgeGroupClearOpen(true)}
              />
            </div>
          </Win>
          <Win
            title={<span {...tid('dept-preferences-title')}>Clothing and shoes</span>}
            aria-label="Clothing and shoes"
            {...tid('dept-preferences-section')}
          >
            <p className={db('m')} {...tid('dept-preferences-subtitle')}>
              Saved sizes help the shelves recommend wearables that fit.
            </p>
            <div>
              <Row
                prefix="fit-attributes"
                title="Fit attributes"
                value={fits.length ? fits.join(', ') : null}
                updated={fits.length ? p.fitAttributesLastUpdated : null}
                loading={p.fitAttributesLoading || p.userFitAttributesLoading}
                onEdit={() => {
                  p.setFitAttributesModalCategory('womens')
                  p.setFitAttributesModalOpen(true)
                }}
                onClear={() => p.setFitAttributesClearOpen(true)}
              />
              <Row
                prefix="shoes"
                title="Shoes"
                value={p.shoesPreference ? `${p.shoesPreference.size}, ${p.shoesPreference.width}` : null}
                updated={p.shoesPreference?.updatedAt}
                loading={p.shoesPreferenceLoading}
                onEdit={() => p.setShoesModalOpen(true)}
                onClear={() => p.setShoesClearOpen(true)}
              />
            </div>
          </Win>
          <Interests />
        </div>
      </div>

      {p.heightWeightModalOpen ? (
        <SizeSheet open onClose={() => p.setHeightWeightModalOpen(false)} onSave={p.saveHeightWeightData} />
      ) : null}
      {p.ageGroupModalOpen ? (
        <AgeSheet
          groups={p.allAgeGroups}
          current={p.ageGroupId}
          loading={p.ageGroupsLoading}
          error={p.ageGroupsError}
          onClose={() => p.setAgeGroupModalOpen(false)}
          onSave={async (id) => {
            if (await p.saveAgeGroupData(id)) p.setAgeGroupModalOpen(false)
          }}
        />
      ) : null}
      {p.fitAttributesModalOpen ? (
        <FitSheet
          open
          category={p.fitAttributesModalCategory}
          fitAttributes={p.allFitAttributes}
          currentValues={p.userFitAttributes}
          loading={p.fitAttributesLoading}
          error={p.fitAttributesError}
          onClose={() => p.setFitAttributesModalOpen(false)}
          onSave={p.saveFitAttributesData}
        />
      ) : null}
      {p.shoesModalOpen ? (
        <ShoeSheet
          open
          initialValue={p.shoesPreference}
          shoeSizes={p.allShoeSizes}
          widths={p.shoeWidths}
          loading={p.shoeSizesLoading}
          error={p.shoeSizesError}
          onClose={() => p.setShoesModalOpen(false)}
          onSave={p.saveShoeSize}
        />
      ) : null}

      <Confirm
        open={p.heightWeightClearOpen}
        prefix="confirm-clear-height-weight"
        title="Clear your height and weight?"
        onNo={() => p.setHeightWeightClearOpen(false)}
        onYes={async () => {
          if (await p.clearHeightWeightData()) say('Height and weight cleared')
          p.setHeightWeightClearOpen(false)
        }}
      />
      <Confirm
        open={p.ageGroupClearOpen}
        prefix="confirm-clear-age-group"
        title="Clear your age group?"
        onNo={() => p.setAgeGroupClearOpen(false)}
        onYes={async () => {
          if (await p.clearAgeGroupData()) say('Age group cleared')
          p.setAgeGroupClearOpen(false)
        }}
      />
      <Confirm
        open={p.fitAttributesClearOpen}
        prefix="confirm-clear-fit-attributes"
        title="Clear your fit attributes?"
        onNo={() => p.setFitAttributesClearOpen(false)}
        onYes={async () => {
          if (await p.clearFitAttributesData()) say('Fit attributes cleared')
          p.setFitAttributesClearOpen(false)
        }}
      />
      <Confirm
        open={p.shoesClearOpen}
        prefix="confirm-clear-shoes"
        title="Clear your shoe size?"
        onNo={() => p.setShoesClearOpen(false)}
        onYes={async () => {
          await p.clearShoeSize()
          p.setShoesClearOpen(false)
        }}
      />
    </Page>
  )
}
