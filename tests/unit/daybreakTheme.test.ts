import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { ART, artOf, artUrl } from '@/daybreak/art.ts'
import { storedImage } from '@/lib/siteImages.ts'
import { DEFAULT_THEME, readStoredTheme, THEME_STORAGE_KEY } from '@/theme/theme.ts'

const store = new Map<string, string>()
const g = globalThis as { window?: unknown }

describe('Daybreak', () => {
  afterEach(() => {
    store.clear()
    delete g.window
  })
  const saved = (theme: string) => {
    store.set(THEME_STORAGE_KEY, theme)
    g.window = { localStorage: { getItem: (k: string) => store.get(k) ?? null } }
    return readStoredTheme()
  }

  it('keeps the choice of someone who had saved a theme under its old name', () => {
    assert.equal(saved('macos-27'), 'daybreak')
    assert.equal(saved('macos-daybreak'), 'daybreak')
    assert.equal(saved('liquid-glass'), 'peacock')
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

describe('pictures from the database', () => {
  const store = 'https://x.supabase.co/storage/v1/object/public/site-images/'

  it('uses the picture the product row points at', () => {
    assert.equal(artOf({ image: `${store}daybreak/buds-a.webp`, name: 'MacBook Air', categoryId: 2 }), 'budsA')
    assert.equal(artUrl({ image: `${store}products/my-lamp.webp`, name: 'Lamp' }), `${store}products/my-lamp.webp`)
  })

  it('never shows an outside or unknown address', () => {
    for (const image of ['https://example.com/a.jpg', `${store}daybreak/gone.webp`, '', null])
      assert.equal(artUrl({ image, name: 'Kettle' }), ART.kettle)
  })

  it('asks the API for every render by its stored name', () => {
    for (const url of Object.values(ART)) assert.match(url, /\/images\/daybreak\/[a-z]+(-[ab])?$/)
    assert.equal(storedImage(`${store}daybreak/tv-b.webp`)?.name, 'tv-b')
  })
})
