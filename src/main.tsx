// Polyfills are added by @vitejs/plugin-legacy (see vite.config.ts), which
// includes only the ones the code actually uses for each bundle.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// The design system first: it owns the base tokens and the component layer.
// Everything after it is the app shell and the screen layer, built on those
// tokens. The two themes load last because each is a scoped presentation
// layer over that base: the macOS 27 frost theme and its dark variant, the
// Liquid Glass theme (the default), and finally the appearance menu that switches
// between them.
import './styles/design-system.css'
import './index.css'
import './styles/app.css'
import './styles/macos-27.css'
import './styles/macos-27-dark.css'
import './styles/liquid-glass.css'
import './styles/theme-menu.css'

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
