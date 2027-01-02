import { siteImage, type ImageSet } from '../lib/siteImages.ts'

/* Two pictures per category and a hero for each of the older themes. The files
   are in the database's storage; see docs/catalog-orders-tracking.md in the API
   repository for how to change one. */

export type GeneratedCategory =
  | 'smartphone'
  | 'laptop'
  | 'tablet'
  | 'earphones'
  | 'tv'
  | 'smartwatch'
  | 'fashion'
  | 'home-kitchen'
  | 'beauty'
  | 'books'
  | 'sports'
  | 'grocery'

const CATEGORIES: GeneratedCategory[] = [
  'smartphone',
  'laptop',
  'tablet',
  'earphones',
  'tv',
  'smartwatch',
  'fashion',
  'home-kitchen',
  'beauty',
  'books',
  'sports',
  'grocery',
]

const categoryImages = (set: ImageSet) =>
  Object.fromEntries(
    CATEGORIES.map((c) => [c, [siteImage(set, `${c}-1`), siteImage(set, `${c}-2`)]]),
  ) as Record<GeneratedCategory, [string, string]>

export const GENERATED_CATEGORY_IMAGES = categoryImages('royal-noir')
export const GENERATED_HERO_IMAGE = siteImage('royal-noir', 'hero')

export const LIQUID_GLASS_CATEGORY_IMAGES = categoryImages('liquid-glass')
export const LIQUID_GLASS_HERO_IMAGE = siteImage('liquid-glass', 'hero')
