// Cross-browser compatibility polyfills
import 'core-js/stable'
import 'regenerator-runtime/runtime'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// The design system first: it owns the base tokens and the component layer.
// Everything after it is the app shell and the screen layer, built on those
// tokens. The two themes load last because each is a scoped presentation
// layer over that base: the macOS 27 frost theme and its dark variant, the
// Liquid Glass theme (the default), and finally the appearance menu that switches
// between them. Royal Noir, the third theme, loads after Liquid Glass; its
// rules are all scoped to its own data-theme value, so the older themes are
// untouched.
import './styles/design-system.css'
import './index.css'
import './styles/app.css'
import './styles/macos-27.css'
import './styles/macos-27-dark.css'
import './styles/liquid-glass.css'
import './styles/royal-noir.css'
import './styles/theme-menu.css'
import './styles/glass-physics.css'

import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'

// CSS Variables Ponyfill for IE11 and older browsers
import cssVars from 'css-vars-ponyfill'

// Initialize CSS Variables Ponyfill
cssVars({
  // Options for the ponyfill
  watch: true, // Watch for changes
  onlyLegacy: true, // Only polyfill legacy browsers
  shadowDOM: false,
  silent: false,
  preserveStatic: true,
  preserveVars: false,
  variables: {
    // Fallback values for CSS custom properties
    '--color-accent': '#007185',
    '--color-bg': '#eaeded',
    '--color-text': '#0f1111',
  },
})

const rootEl = document.getElementById('root') as HTMLElement
rootEl.setAttribute('data-testid', 'root')

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
