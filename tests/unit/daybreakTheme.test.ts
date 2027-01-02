import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { ART, artOf } from '@/daybreak/art.ts'
import { DEFAULT_THEME, readStoredTheme, THEME_STORAGE_KEY } from '@/theme/theme.ts'

const store = new Map<string, string>()
const g = globalThis as { window?: unknown }

describe('macOS Daybreak', () => {
  afterEach(() => {
    store.clear()
    delete g.window
  })
  const saved = (theme: string) => {
    store.set(THEME_STORAGE_KEY, theme)
    g.window = { localStorage: { getItem: (k: string) => store.get(k) ?? null } }
    return readStoredTheme()
  }

  it('opens for someone who had saved the macOS 27 theme it replaced', () => {
    assert.equal(saved('macos-27'), 'macos-daybreak')
  })

  it('leaves other saved themes alone and sends unknown ones to the default', () => {
    assert.equal(saved('royal-noir'), 'royal-noir')
    assert.equal(saved('storefront'), DEFAULT_THEME)
    assert.equal(saved('toString'), DEFAULT_THEME)
  })

  it('gives each product a fitting render, and always the same one', () => {
    const laptop = { name: 'MacBook Air M3', categoryId: 2, seed: 902080 }
    assert.match(artOf(laptop), /^laptop/)
    assert.equal(artOf(laptop), artOf({ ...laptop }))
    assert.match(artOf({ name: 'Galaxy Watch', categoryId: 11 }), /^watch/)
    assert.ok(artOf({}) in ART)
  })
})
