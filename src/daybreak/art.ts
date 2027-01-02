import { siteImage, storedImage } from '../lib/siteImages.ts'

const render = (name: string) => siteImage('daybreak', name)

/** macOS Daybreak's product renders: one look for every shelf, cut out so they sit on any surface. */
export const ART = {
  book: render('book'),
  bottle: render('bottle'),
  budsA: render('buds-a'),
  budsB: render('buds-b'),
  cooktop: render('cooktop'),
  fan: render('fan'),
  fryer: render('fryer'),
  gamepad: render('gamepad'),
  headphonesA: render('headphones-a'),
  headphonesB: render('headphones-b'),
  helmet: render('helmet'),
  iron: render('iron'),
  kettle: render('kettle'),
  laptopA: render('laptop-a'),
  laptopB: render('laptop-b'),
  mixer: render('mixer'),
  phoneA: render('phone-a'),
  phoneB: render('phone-b'),
  pouch: render('pouch'),
  purifier: render('purifier'),
  shirt: render('shirt'),
  sofa: render('sofa'),
  speaker: render('speaker'),
  tablet: render('tablet'),
  tvA: render('tv-a'),
  tvB: render('tv-b'),
  vacuum: render('vacuum'),
  watchA: render('watch-a'),
  watchB: render('watch-b'),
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
  5: ['shirt', 'shirt'],
  6: ['kettle', 'fryer'],
  7: ['bottle', 'bottle'],
  8: ['book', 'book'],
  9: ['helmet', 'helmet'],
  10: ['pouch', 'pouch'],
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
  /** The product's picture, as the API gave it. */
  image?: string | null
  name?: string | null
  categoryId?: number | string | null
  seed?: number | string | null
}

/** A render's name in storage: budsA is "buds-a". */
const BY_FILE = new Map((Object.keys(ART) as Art[]).map((a) => [a.replace(/[A-Z]/, (c) => `-${c.toLowerCase()}`), a]))

/** The render for a product: the database's choice, or else a fitting one that never changes. */
export function artOf({ image, name, categoryId, seed }: ArtQuery): Art {
  const stored = storedImage(image)
  const chosen = stored?.set === 'daybreak' ? BY_FILE.get(stored.name) : undefined
  if (chosen) return chosen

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

/** A picture of the product's own, rather than one of the renders. */
export const ownPhoto = (image?: string | null): string | undefined =>
  storedImage(image)?.set === 'products' ? (image ?? undefined) : undefined

export const artUrl = (query: ArtQuery): string => ownPhoto(query.image) ?? ART[artOf(query)]

/** The photographs on the pages themselves. */
export const scene = render
