/**
 * macOS Daybreak's product renders: transparent 720px WebP files, one look for
 * every shelf. `new URL` keeps them as files (Vite hashes them) and also works
 * in the Node test runner.
 */
export const ART = {
  book: new URL('./img/book.webp', import.meta.url).href,
  bottle: new URL('./img/bottle.webp', import.meta.url).href,
  budsA: new URL('./img/buds-a.webp', import.meta.url).href,
  budsB: new URL('./img/buds-b.webp', import.meta.url).href,
  cooktop: new URL('./img/cooktop.webp', import.meta.url).href,
  fan: new URL('./img/fan.webp', import.meta.url).href,
  fryer: new URL('./img/fryer.webp', import.meta.url).href,
  gamepad: new URL('./img/gamepad.webp', import.meta.url).href,
  headphonesA: new URL('./img/headphones-a.webp', import.meta.url).href,
  headphonesB: new URL('./img/headphones-b.webp', import.meta.url).href,
  helmet: new URL('./img/helmet.webp', import.meta.url).href,
  iron: new URL('./img/iron.webp', import.meta.url).href,
  kettle: new URL('./img/kettle.webp', import.meta.url).href,
  laptopA: new URL('./img/laptop-a.webp', import.meta.url).href,
  laptopB: new URL('./img/laptop-b.webp', import.meta.url).href,
  mixer: new URL('./img/mixer.webp', import.meta.url).href,
  phoneA: new URL('./img/phone-a.webp', import.meta.url).href,
  phoneB: new URL('./img/phone-b.webp', import.meta.url).href,
  pouch: new URL('./img/pouch.webp', import.meta.url).href,
  purifier: new URL('./img/purifier.webp', import.meta.url).href,
  shirt: new URL('./img/shirt.webp', import.meta.url).href,
  sofa: new URL('./img/sofa.webp', import.meta.url).href,
  speaker: new URL('./img/speaker.webp', import.meta.url).href,
  tablet: new URL('./img/tablet.webp', import.meta.url).href,
  tvA: new URL('./img/tv-a.webp', import.meta.url).href,
  tvB: new URL('./img/tv-b.webp', import.meta.url).href,
  vacuum: new URL('./img/vacuum.webp', import.meta.url).href,
  watchA: new URL('./img/watch-a.webp', import.meta.url).href,
  watchB: new URL('./img/watch-b.webp', import.meta.url).href,
}

export type Art = keyof typeof ART

/** Products that exist as 3D models, by render. */
export const LIVE: Partial<
  Record<Art, 'laptop' | 'phone' | 'tablet' | 'tv' | 'audio' | 'buds' | 'speaker' | 'watch'>
> = {
  laptopA: 'laptop',
  laptopB: 'laptop',
  phoneA: 'phone',
  phoneB: 'phone',
  tablet: 'tablet',
  tvA: 'tv',
  tvB: 'tv',
  headphonesA: 'audio',
  headphonesB: 'audio',
  budsA: 'buds',
  budsB: 'buds',
  speaker: 'speaker',
  watchA: 'watch',
  watchB: 'watch',
}

/* What a product is called says more than its department, so names go first. */
const BY_NAME: [RegExp, Art | [Art, Art]][] = [
  [/\b(tab|tablet|ipad|pad)\b/, 'tablet'],
  [/controller|gamepad|joystick|console|playstation|xbox|nintendo/, 'gamepad'],
  [/headset|headphone|over-ear|on-ear|\banc over/, ['headphonesA', 'headphonesB']],
  [/speaker|soundbar/, 'speaker'],
  [/airdopes|buds|earbud|earphone|true wireless|airpod|neckband/, ['budsA', 'budsB']],
  [/mixer|grinder|juicer|blender/, 'mixer'],
  [/fryer|oven|microwave/, 'fryer'],
  [/cooktop|induction|stove/, 'cooktop'],
  [/vacuum/, 'vacuum'],
  [/kettle/, 'kettle'],
  [/purifier/, 'purifier'],
  [/\biron\b/, 'iron'],
  [/\bfan\b|cooler/, 'fan'],
  [/helmet/, 'helmet'],
  [/sofa|chair|couch|recliner/, 'sofa'],
  [/macbook|laptop|notebook|thinkpad|chromebook/, ['laptopA', 'laptopB']],
  [/\bwatch\b|colorfit|fitbit/, ['watchA', 'watchB']],
  [/\btv\b|television/, ['tvA', 'tvB']],
]

const BY_DEPARTMENT: Record<number, [Art, Art]> = {
  1: ['phoneA', 'phoneB'],
  2: ['laptopA', 'laptopB'],
  3: ['tvA', 'tvB'],
  4: ['headphonesA', 'budsA'],
  6: ['kettle', 'fryer'],
  11: ['watchA', 'watchB'],
  21: ['gamepad', 'gamepad'],
  22: ['bottle', 'bottle'],
  23: ['pouch', 'pouch'],
  24: ['helmet', 'helmet'],
  25: ['sofa', 'sofa'],
}

const BY_WORD: [RegExp, Art | [Art, Art]][] = [
  [/phone|galaxy|redmi|moto|iphone|5g|pixel|oneplus|nokia/, ['phoneA', 'phoneB']],
  [/audio|sound/, 'speaker'],
  [/shirt|dress|shoe|jeans|kurta|saree|jacket|fashion|glove/, 'shirt'],
  [/book|novel|paperback/, 'book'],
  [/serum|cream|lotion|shampoo|baby|bottle|beauty/, 'bottle'],
  [/food|coffee|rice|oil|grocery|litter|dog|cat/, 'pouch'],
]

export type ArtQuery = {
  name?: string | null
  categoryId?: number | string | null
  seed?: number | string | null
}

/** The render for a product. The same product always gets the same one. */
export function artOf({ name, categoryId, seed }: ArtQuery): Art {
  const text = (name ?? '').toLowerCase()
  let hash = 0
  for (const c of String(seed ?? text)) hash = (hash * 31 + c.charCodeAt(0)) >>> 0
  const pick = (art: Art | [Art, Art]): Art => (typeof art === 'string' ? art : art[hash % 2])

  const department = Number(categoryId)
  const hit =
    BY_NAME.find(([words]) => words.test(text))?.[1] ??
    BY_DEPARTMENT[department] ??
    BY_WORD.find(([words]) => words.test(text))?.[1]
  return pick(hit ?? 'pouch')
}

export const artUrl = (query: ArtQuery): string => ART[artOf(query)]
