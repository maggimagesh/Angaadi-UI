# Angaadi UI - E-Commerce Platform

A modern, accessible, and cross-browser compatible e-commerce web application for shopping in India.

## Features

- 🫧 Three themes — Liquid Glass (default), macOS Daybreak and Royal Noir — each in light, dark or system mode
- 🌐 Cross-browser compatible (Chrome, Firefox, Safari, Edge, IE11)
- 📱 Fully responsive (320px to desktop)
- ♿ WCAG 2.1 AA accessible
- ⚡ Optimized performance with code splitting
- 🔒 Type-safe with TypeScript

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The development server runs at `http://localhost:3000`

## Technology Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Zustand** - State management
- **PostCSS + Autoprefixer** - CSS processing

## Browser Support

- Chrome/Firefox/Safari/Edge (latest 2 versions)
- Internet Explorer 11 (with polyfills)
- iOS Safari & Android Chrome (latest 2 versions)
- Mobile-optimized for 320px+ screens

## Project Structure

```
src/
├── api/           # API integration
├── components/    # Reusable components
├── pages/         # Page components
├── store/         # State management
├── styles/        # Global styles and tokens
├── types/         # TypeScript definitions
└── utils/         # Utility functions
```

## Design system

The base layer below both themes is modelled on a large Indian retail
storefront. Everything is driven by the tokens in `src/styles/design-system.css`;
the Liquid Glass and Royal Noir themes re-point those tokens and restyle the screens on
top. The base is not offered as a theme of its own.

| Role | Token | Value |
| --- | --- | --- |
| Header belt, footer base | `--color-navy` | `#131921` |
| Sub-nav, footer link farm | `--color-navy-2` | `#232f3e` |
| Page ground | `--color-bg` | `#eaeded` |
| Cards | `--color-surface-raised` | `#ffffff` |
| Body ink | `--color-text` | `#0f1111` |
| Links | `--color-accent` | `#007185` (rust `#c7511f` on hover) |
| Add to cart | `--color-gold` | `#ffd814` |
| Buy now | `--color-orange` | `#ffa41c` |
| Search button | `--color-tan` | `#febd69` |
| Prices | `--color-price` | `#b12704` |
| Rating stars | `--color-star` | `#de7921` |

The stylesheets layer in one direction only:

```
styles/design-system.css   tokens + component classes (.btn, .input, .card, .tag, .table, .dialog)
index.css                  app shell, content column, utilities
styles/app.css             the screens — header, footer, home, cards, listing, PDP, cart, checkout
styles/tokens.css          a bridge that maps legacy custom-property names onto the above
```

## Themes and appearance

The header's **Appearance** button opens a settings panel with two independent
choices, both remembered per browser and synced across open tabs:

| Theme | `data-theme` on `<html>` | Stylesheet |
| --- | --- | --- |
| Liquid Glass (default) | `liquid-glass` | `styles/liquid-glass.css` |
| macOS Daybreak | `macos-daybreak` | `daybreak/` (its own components and styles) |
| Royal Noir | `royal-noir` | `styles/royal-noir.css` |

| Mode | Result |
| --- | --- |
| Light (default) | no `data-scheme` attribute — the light UI is unchanged |
| Dark | `data-scheme="dark"` |
| System | follows `prefers-color-scheme`, live |

macOS Daybreak is a separate front end in `src/daybreak`, loaded only when the
theme is chosen. It draws every shop page with its own components and shares the
hooks, stores and API clients with the other themes. The home page is a Three.js
story driven by scroll (`home.ts`, `stage.ts`, `models.ts`); with reduced motion
or no WebGL the same chapters show still renders. The playground fixtures keep
their markup, ids and timing in every theme, so `daybreak/fixtures.css` only
restyles them. A stored choice of the retired macOS 27 theme opens Daybreak.

The Liquid Glass dark palette lives in the dark block of
`styles/liquid-glass.css`. The Liquid Glass theme (`--lg-*` tokens) follows
[Liquid Glass UI](https://liquidglass.onemorethink.dev/): translucent panels
with a bright rim and specular edge over a soft ambient light field, real
backdrop blur on the sticky bar, flyouts, dialogs, drawers and glass controls,
tinted blue glass for the main action, 980px pills and 24px cards. It is pure
CSS, so it needs no WebGL; without `backdrop-filter`, or with reduced
transparency, every surface falls back to a solid fill. It replaced the Apple
theme.

An inline script in `index.html` applies the stored theme and mode before
first paint, so there is no flash. Theme switches cross-fade as one
view transition and suspend per-element transitions for that frame.
`--color-paper` is the card fill the dark palettes re-point. A stored choice
from the retired Storefront or Apple theme falls back to Liquid Glass.

## Documentation

- **Architecture**: Mobile-first responsive design
- **Accessibility**: Keyboard navigation, screen reader support, ARIA labels

## Author

**Magesh Kumar A T**

---

Built with React + TypeScript + Vite

## Pictures

No product or page picture is bundled with the site. They are stored in Supabase and loaded through the API at `/api/v1/images/{set}/{name}`; `src/lib/siteImages.ts` builds the address. A product shows the picture its `imageurl` points at, as long as that is in our own storage. The favicon and the Daybreak intro video are still files in this repository.
