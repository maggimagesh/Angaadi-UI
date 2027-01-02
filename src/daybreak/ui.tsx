/* Daybreak's own small pieces. Nothing here comes from the other themes. */
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type InputHTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { Link, type LinkProps } from 'react-router-dom'
import { Foot } from './Foot'
import { db, tid } from './names'

const PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l1 12H4z" />
      <path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c.8-4.2 3.6-6.3 7.5-6.3s6.7 2.1 7.5 6.3" />
    </>
  ),
  heart: <path d="M12 20S4 15.2 4 9.300A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.300C20 15.2 12 20 12 20Z" />,
  sliders: (
    <>
      <path d="M4 8h9M19 8h1M4 16h1M11 16h9" />
      <circle cx="16" cy="8" r="2.6" />
      <circle cx="8" cy="16" r="2.6" />
    </>
  ),
  home: <path d="M4 11.5 12 4l8 7.500V20h-5.500v-5h-5v5H4z" />,
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  replay: <path d="M5 12a7 7 0 1 0 2.3-5.200M5 4v4h4" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
}
export const Icon = ({ n }: { n: keyof typeof PATHS }) => (
  <svg className={db('i')} viewBox="0 0 24 24" aria-hidden="true">
    {PATHS[n]}
  </svg>
)

/** Letters rise one after another; screen readers get the plain words. */
export function Reveal({ text }: { text: string }) {
  const words = text.split(' ')
  const start = words.map((_, i) => words.slice(0, i).join('').length)
  return (
    <>
      <span className={db('sr')}>{text}</span>
      <span className={db('rv')} aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            <span className={db('w')}>
              {[...word].map((c, i) => (
                <i key={i} style={{ '--n': start[w] + i } as CSSProperties}>
                  {c}
                </i>
              ))}
            </span>{' '}
          </span>
        ))}
      </span>
    </>
  )
}

/* ── buttons: light follows the pointer, the label swaps when it is done ── */
const follow = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
}
type Look = { go?: boolean; wide?: boolean }
const look = ({ go, wide }: Look) => db(`btn${go ? ' go' : ''}${wide ? ' wide' : ''}`)

export function Btn({
  go,
  wide,
  done,
  onClick,
  children,
  ...rest
}: Look & { done?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const [lit, setLit] = useState(false)
  useEffect(() => {
    if (!lit) return
    const t = window.setTimeout(() => setLit(false), 1700)
    return () => window.clearTimeout(t)
  }, [lit])
  return (
    <button
      type="button"
      {...rest}
      className={`${look({ go, wide })}${lit ? ' db-done' : ''}`}
      onPointerEnter={follow}
      onClick={(e) => {
        onClick?.(e)
        if (done) setLit(true)
      }}
    >
      {done ? (
        <>
          <span className={db('l1')}>{children}</span>
          <span className={db('l2')} aria-hidden="true">
            {done}
          </span>
        </>
      ) : (
        children
      )}
    </button>
  )
}
export const BtnLink = ({ go, wide, ...rest }: Look & LinkProps) => (
  <Link {...rest} className={look({ go, wide })} onPointerEnter={follow} />
)

/* ── fields ───────────────────────────────────────────────────────────── */
type FieldBase = { id: string; label: ReactNode; error?: ReactNode; hint?: ReactNode }
export function Field({
  id,
  label,
  error,
  hint,
  ...rest
}: FieldBase & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={db('f')}>
      <label htmlFor={id}>{label}</label>
      <input {...tid(id)} aria-invalid={error ? true : undefined} {...rest} className={db('in')} />
      {hint ? <span className={db('m')}>{hint}</span> : null}
      {error ? (
        <span className={db('err')} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}
export const Area = ({ id, label, ...rest }: FieldBase & TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <div className={db('f')}>
    <label htmlFor={id}>{label}</label>
    <textarea {...tid(id)} rows={4} {...rest} className={db('in')} />
  </div>
)
export const Pick = ({
  id,
  label,
  children,
  ...rest
}: FieldBase & SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className={db('f')}>
    <label htmlFor={id}>{label}</label>
    <select {...tid(id)} {...rest} className={db('in')}>
      {children}
    </select>
  </div>
)
export function Range({
  id,
  label,
  out,
  ...rest
}: FieldBase & { out: ReactNode; value: number; min: number; max: number } & Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'min' | 'max'
  >) {
  const v = `${((rest.value - rest.min) / (rest.max - rest.min)) * 100}%`
  return (
    <div className={db('f')}>
      <label htmlFor={id}>
        {label}: <output htmlFor={id}>{out}</output>
      </label>
      <input {...tid(id)} type="range" {...rest} style={{ '--v': v } as CSSProperties} />
    </div>
  )
}
export const Check = ({
  children,
  sw,
  ...rest
}: { children: ReactNode; sw?: boolean } & InputHTMLAttributes<HTMLInputElement>) => (
  <label className={db(`ck${sw ? ' sw' : ''}`)}>
    <input type="checkbox" {...rest} />
    <span>{children}</span>
  </label>
)
export function Seg<T extends string>({
  options,
  value,
  onPick,
  label,
  full,
  prefix,
}: {
  options: readonly (readonly [T, string])[]
  value: T
  onPick: (v: T) => void
  label: string
  full?: boolean
  prefix?: string
}) {
  return (
    <div className={db(`seg${full ? ' full' : ''}`)} role="group" aria-label={label}>
      {options.map(([v, t]) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          onClick={() => onPick(v)}
          {...(prefix ? tid(`${prefix}-${v}`) : {})}
        >
          {t}
        </button>
      ))}
    </div>
  )
}

/* ── page furniture ───────────────────────────────────────────────────── */
export const Page = ({
  children,
  foot = true,
  ...rest
}: {
  children: ReactNode
  foot?: boolean
  id?: string
  'data-testid'?: string
}) => (
  <div className="db">
    <main {...rest}>
      <div className={db('page wrap')}>{children}</div>
    </main>
    {foot ? <Foot /> : null}
  </div>
)
export const Head = ({
  title,
  lede,
  testId,
  children,
}: {
  title: string
  lede?: ReactNode
  testId?: string
  children?: ReactNode
}) => (
  <header className={db('g')}>
    <div className={db('c9')}>
      <h1 data-testid={testId}>
        <Reveal text={title} />
      </h1>
      {lede ? <p className={db('lede')}>{lede}</p> : null}
    </div>
    {children}
  </header>
)
export const Two = ({ children }: { children: [ReactNode, ReactNode] }) => (
  <div className={db('g')} style={{ marginTop: 56 }}>
    <div className={db('c7')}>{children[0]}</div>
    <div className={db('c5')}>{children[1]}</div>
  </div>
)
export const Win = ({
  title,
  children,
  flat,
  ...rest
}: {
  title?: ReactNode
  children: ReactNode
  flat?: boolean
  id?: string
  'aria-label'?: string
  'data-testid'?: string
}) => (
  <section {...rest} className={db(`win stack${flat ? ' flat' : ''}`)}>
    {title ? <h2>{title}</h2> : null}
    {children}
  </section>
)
export const Line = ({
  k,
  children,
  sum,
  testId,
}: {
  k: ReactNode
  children: ReactNode
  sum?: boolean
  testId?: string
}) => (
  <div className={db(`line${sum ? ' sum' : ''}`)} data-testid={testId}>
    <dt>{k}</dt>
    <dd className={db('num')}>{children}</dd>
  </div>
)
export const Empty = ({
  title,
  body,
  photo,
  children,
}: {
  title: string
  body: ReactNode
  /** A square picture to show in place of the small sun. */
  photo?: string
  children?: ReactNode
}) => (
  <div className={db(photo ? 'empty pictured' : 'empty')}>
    {photo ? <img src={photo} alt="" width={900} height={900} /> : null}
    <h2>{title}</h2>
    <p className={db('m')}>{body}</p>
    {children ? <div className={db('row')}>{children}</div> : null}
  </div>
)
export const Bullets = ({ children }: { children: ReactNode[] }) => (
  <ul className={db('list-d')}>
    {children.map((x, i) => (
      <li key={i}>{x}</li>
    ))}
  </ul>
)
export const Wait = ({ text = 'Loading' }: { text?: string }) => (
  <p className={db('m')} role="status">
    {text}
  </p>
)
export const Skeletons = ({ count }: { count: number }) => (
  <div className={db('cards')} role="status" aria-label="Loading products">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={db('skel')} />
    ))}
  </div>
)
export const Problem = ({
  title,
  children,
  ...rest
}: {
  title?: string
  children: ReactNode
  id?: string
  'data-testid'?: string
}) => (
  <div {...rest} role="alert" className={`${db('note')} ${db('alert-box')}`}>
    {title ? <p className={db('b')}>{title}</p> : null}
    {children}
  </div>
)

/* ── sheets: native dialogs, so focus, Escape and stacking are the browser's ── */
export function Sheet({
  title,
  onClose,
  children,
  size = '',
  id,
  contentId,
  titleId,
  closeId,
  plain,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  /** w: wide, tr: top right, top: near the top */
  size?: string
  id?: string
  contentId?: string
  titleId?: string
  closeId?: string | null
  /** No title row and no padding; the caller draws its own. */
  plain?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (!d.open) d.showModal()
    // Closing before React removes it hands focus back to whatever opened it.
    return () => d.close()
  }, [])
  return createPortal(
    <div className="db">
      <dialog
        ref={ref}
        {...(id ? tid(id) : {})}
        className={db(size)}
        aria-label={title}
        onCancel={(e) => {
          e.preventDefault()
          onClose()
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        {plain ? (
          children
        ) : (
          <div className={db('plain')} data-testid={contentId}>
            <div className={db('dh')}>
              <h2 {...(titleId ? tid(titleId) : {})}>{title}</h2>
              {closeId === null ? null : (
                <button
                  type="button"
                  className={db('ico')}
                  aria-label="Close"
                  onClick={onClose}
                  {...(closeId ? tid(closeId) : {})}
                >
                  <Icon n="close" />
                </button>
              )}
            </div>
            <div className={db('db')}>{children}</div>
          </div>
        )}
      </dialog>
    </div>,
    document.body,
  )
}

export function Confirm({
  open,
  title,
  body,
  yes = 'Yes',
  no = 'No',
  onYes,
  onNo,
  prefix,
}: {
  open: boolean
  title: string
  body?: ReactNode
  yes?: string
  no?: string
  onYes: () => void
  onNo: () => void
  prefix: string
}) {
  if (!open) return null
  return (
    <Sheet
      title={title}
      onClose={onNo}
      id={`${prefix}-modal`}
      contentId={`${prefix}-content`}
      titleId={`${prefix}-title`}
    >
      {body ? <p>{body}</p> : null}
      <div className={db('row')}>
        <Btn go {...tid(`${prefix}-yes`)} onClick={onYes}>
          {yes}
        </Btn>
        <Btn {...tid(`${prefix}-no`)} onClick={onNo}>
          {no}
        </Btn>
      </div>
    </Sheet>
  )
}
