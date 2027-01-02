/* Three themes: Liquid Glass (the default), macOS Daybreak and Royal Noir
   (royal black, metallic gold cursive, deep burgundy). Liquid Glass and Royal
   Noir are CSS layers over the shared base in design-system.css / app.css.
   Daybreak draws every shop screen with its own components (src/daybreak) and
   only reskins the playground fixtures. The active one is data-theme on
   <html>, which is therefore always set.

   Appearance (light / dark / system) is a second, independent axis. It is
   resolved to a concrete scheme and written as data-scheme on <html>, so every
   theme can carry its own dark palette. The inline script in index.html runs
   the same resolution before first paint — keep the two in step. */

export const THEMES = ['liquid-glass', 'macos-daybreak', 'royal-noir'] as const

export type Theme = (typeof THEMES)[number]

export const DEFAULT_THEME: Theme = 'liquid-glass'

export const THEME_STORAGE_KEY = 'angaadi:theme'

export const THEME_LABELS: Record<Theme, string> = {
  'macos-daybreak': 'macOS Daybreak',
  'liquid-glass': 'Tahoe Glass',
  'royal-noir': 'Royal Noir',
}

export const THEME_DESCRIPTIONS: Record<Theme, string> = {
  'macos-daybreak': 'Black, white and one sun that rises as you scroll',
  'liquid-glass': 'Teal, amber and cream paper — glass only on the chrome',
  'royal-noir': 'Royal black, metallic gold cursive and burgundy',
}

export const APPEARANCES = ['light', 'dark', 'system'] as const

export type Appearance = (typeof APPEARANCES)[number]

export type Scheme = Exclude<Appearance, 'system'>

/* Light is the default; dark and system are opt-in from the appearance menu. */
export const DEFAULT_APPEARANCE: Appearance = 'light'

export const APPEARANCE_STORAGE_KEY = 'angaadi:appearance'

export const APPEARANCE_LABELS: Record<Appearance, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
}

const THEME_COLORS: Record<Theme, Record<Scheme, string>> = {
  'macos-daybreak': { light: '#f4f4f5', dark: '#101013' },
  'liquid-glass': { light: '#faf6ee', dark: '#0b3b3a' },
  /* Royal Noir is inherently dark in both appearances. */
  'royal-noir': { light: '#0a0a0c', dark: '#0a0a0c' },
}

const DARK_QUERY = '(prefers-color-scheme: dark)'

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value)
}

export function isAppearance(value: unknown): value is Appearance {
  return typeof value === 'string' && (APPEARANCES as readonly string[]).includes(value)
}

function readStored<T>(key: string, guard: (value: unknown) => value is T, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key)
    if (guard(stored)) return stored
  } catch {
    // Storage may be unavailable in private or restricted browsing modes.
  }
  return fallback
}

function writeStored(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Persistence is optional; the in-memory setting remains fully functional.
  }
}

/* Themes that were replaced, and what a visitor who had saved one gets now.
   Anything else no longer offered falls back to the default. index.html does
   the same before first paint. */
const REPLACED_THEMES: Record<string, Theme> = { 'macos-27': 'macos-daybreak' }

export function readStoredTheme(): Theme {
  const stored = readStored(THEME_STORAGE_KEY, (v): v is string => typeof v === 'string', DEFAULT_THEME)
  const current = REPLACED_THEMES[stored] ?? stored
  return isTheme(current) ? current : DEFAULT_THEME
}

export function readStoredAppearance(): Appearance {
  return readStored(APPEARANCE_STORAGE_KEY, isAppearance, DEFAULT_APPEARANCE)
}

export function systemPrefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches
}

export function resolveScheme(appearance: Appearance): Scheme {
  if (appearance === 'system') return systemPrefersDark() ? 'dark' : 'light'
  return appearance
}

/* Writes both axes to <html>. Light leaves no data-scheme attribute, so the
   light DOM is exactly what it was before appearance existed. */
export function applyTheme(theme: Theme, appearance: Appearance = readStoredAppearance()): void {
  const root = document.documentElement
  const scheme = resolveScheme(appearance)

  root.setAttribute('data-theme', theme)

  if (scheme === 'dark') {
    root.setAttribute('data-scheme', 'dark')
  } else {
    root.removeAttribute('data-scheme')
  }

  root.style.colorScheme = scheme

  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) themeColor.content = THEME_COLORS[theme][scheme]

  writeStored(THEME_STORAGE_KEY, theme)
  writeStored(APPEARANCE_STORAGE_KEY, appearance)
}

export function nextTheme(current: Theme): Theme {
  const index = THEMES.indexOf(current)
  return THEMES[(index + 1) % THEMES.length]
}

export function watchSystemScheme(onChange: () => void): () => void {
  if (typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(DARK_QUERY)
  // Safari < 14 only implements the deprecated addListener API.
  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }
  query.addListener(onChange)
  return () => query.removeListener(onChange)
}
