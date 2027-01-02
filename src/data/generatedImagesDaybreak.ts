import { ART } from '../daybreak/art'
import { siteImage } from '../lib/siteImages'
import type { GeneratedCategory } from './generatedImages'

/* The category set the playground fixtures ask for. Daybreak's own pages pick a
   render per product instead (artOf in src/daybreak/art.ts). */
export const DAYBREAK_CATEGORY_IMAGES: Record<GeneratedCategory, [string, string]> = {
  smartphone: [ART.phoneA, ART.phoneB],
  laptop: [ART.laptopA, ART.laptopB],
  tablet: [ART.tablet, ART.tablet],
  earphones: [ART.headphonesA, ART.budsA],
  tv: [ART.tvA, ART.tvB],
  smartwatch: [ART.watchA, ART.watchB],
  fashion: [ART.shirt, ART.shirt],
  'home-kitchen': [ART.kettle, ART.fryer],
  beauty: [ART.bottle, ART.bottle],
  books: [ART.book, ART.book],
  sports: [ART.helmet, ART.helmet],
  grocery: [ART.pouch, ART.pouch],
}

export const DAYBREAK_HERO_IMAGE = siteImage('daybreak', 'hero-lineup')
