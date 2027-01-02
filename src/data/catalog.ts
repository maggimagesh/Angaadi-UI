import { storedImage } from '../lib/siteImages'
import {
  GENERATED_CATEGORY_IMAGES,
  GENERATED_HERO_IMAGE,
  LIQUID_GLASS_CATEGORY_IMAGES,
  LIQUID_GLASS_HERO_IMAGE,
  type GeneratedCategory,
} from './generatedImages'
import { DAYBREAK_CATEGORY_IMAGES, DAYBREAK_HERO_IMAGE } from './generatedImagesDaybreak'
import type { Theme } from '../theme/theme'

/** Each theme has its own generated imagery set, shot in that theme's style. */
export const THEME_CATEGORY_IMAGES: Record<Theme, Record<GeneratedCategory, [string, string]>> = {
  'royal-noir': GENERATED_CATEGORY_IMAGES,
  'liquid-glass': LIQUID_GLASS_CATEGORY_IMAGES,
  'macos-daybreak': DAYBREAK_CATEGORY_IMAGES,
}

export const THEME_HERO_IMAGES: Record<Theme, string> = {
  'royal-noir': GENERATED_HERO_IMAGE,
  'liquid-glass': LIQUID_GLASS_HERO_IMAGE,
  'macos-daybreak': DAYBREAK_HERO_IMAGE,
}

export function currentTheme(): Theme {
  if (typeof document !== 'undefined') {
    const t = document.documentElement.getAttribute('data-theme')
    if (t === 'royal-noir' || t === 'macos-daybreak' || t === 'liquid-glass') return t
  }
  return 'liquid-glass'
}

export function heroImageForTheme(theme: Theme = currentTheme()): string {
  return THEME_HERO_IMAGES[theme]
}

/* Reverse lookup so a stored/sample image from one theme's set remaps to the
   same category+variant in the active theme's set. */
const GENERATED_URI_INDEX = new Map<string, { category: GeneratedCategory; variant: number }>()
for (const set of Object.values(THEME_CATEGORY_IMAGES)) {
  for (const [category, variants] of Object.entries(set) as [GeneratedCategory, [string, string]][]) {
    variants.forEach((uri, variant) => GENERATED_URI_INDEX.set(uri, { category, variant }))
  }
}

export type Department = {
  id: number
  /** Short label used on the header chip row. */
  chip?: string
  /** Full department name used in the mega-menu and the home grid. */
  name: string
  slug: string
  /** Which category art stands for it. */
  art: CatalogArt
  /** Sub-links, grouped as they appear in the mega-menu. */
  groups?: { label: string; items: string[] }[]
  brands?: string[]
}

export type CatalogArt = GeneratedCategory

/** Uniform category art for the active theme (see generatedImages.ts). */
export function artUrl(art: CatalogArt, variant = 0, theme: Theme = currentTheme()): string {
  const images = THEME_CATEGORY_IMAGES[theme][art]
  return images[Math.abs(variant) % images.length]
}

/** The five chips that live in the header's third row. */
export const HEADER_CATEGORIES = [
  { id: 1, name: 'Mobiles', slug: 'mobiles-tablets', testId: 'category-chip-Mobiles' },
  { id: 2, name: 'Laptops', slug: 'laptops-computers', testId: 'category-chip-Laptops' },
  { id: 3, name: 'Television', slug: 'tvs-appliances', testId: 'category-chip-Television' },
  { id: 6, name: 'Appliances', slug: 'home-kitchen', testId: 'category-chip-Appliances' },
  { id: 4, name: 'Accessories', slug: 'audio-headphones', testId: 'category-chip-Accessories' },
] as const

export const DEPARTMENTS: Department[] = [
  {
    id: 1,
    chip: 'Mobiles',
    name: 'Mobiles & Tablets',
    slug: 'mobiles-tablets',
    art: 'smartphone',
    brands: ['Samsung', 'Motorola', 'Nokia', 'Redmi', 'OnePlus'],
    groups: [
      { label: 'By use', items: ['5G phones', 'Camera-first', 'Gaming phones', 'Big battery', 'Under ₹15,000'] },
      { label: 'Tablets', items: ['Android tablets', 'Keyboard cases', 'Styluses', 'Kids tablets'] },
    ],
  },
  {
    id: 2,
    chip: 'Laptops',
    name: 'Laptops & Computers',
    slug: 'laptops-computers',
    art: 'laptop',
    brands: ['Acer', 'HP', 'Dell', 'Lenovo', 'Asus'],
    groups: [
      { label: 'By use', items: ['Thin & light', 'Gaming', 'Creator', 'Business', 'Under ₹40,000'] },
      { label: 'Add-ons', items: ['Docks', 'Monitors', 'Keyboards', 'Chargers'] },
    ],
  },
  {
    id: 3,
    chip: 'Television',
    name: 'TVs & Appliances',
    slug: 'tvs-appliances',
    art: 'tv',
    brands: ['Hisense', 'Samsung', 'LG', 'Redmi', 'Sony'],
    groups: [
      { label: 'By size', items: ['32-inch', '43-inch', '55-inch', '65-inch and up'] },
      { label: 'Around the TV', items: ['Soundbars', 'Wall mounts', 'Streaming sticks', 'HDMI cables'] },
    ],
  },
  {
    id: 4,
    chip: 'Accessories',
    name: 'Audio & Headphones',
    slug: 'audio-headphones',
    art: 'earphones',
    brands: ['boAt', 'Sony', 'JBL', 'Noise', 'Sennheiser'],
    groups: [
      { label: 'By type', items: ['True wireless', 'Over-ear', 'Neckband', 'Wired', 'Under ₹2,000'] },
      { label: 'For home', items: ['Soundbars', 'Bluetooth speakers', 'Party speakers'] },
    ],
  },
  {
    id: 6,
    chip: 'Appliances',
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    art: 'home-kitchen',
    brands: ['Philips', 'Prestige', 'Bajaj', 'Havells', 'Butterfly'],
    groups: [
      { label: 'Kitchen', items: ['Mixer grinders', 'Air fryers', 'Induction cooktops', 'Kettles'] },
      { label: 'Home', items: ['Vacuum cleaners', 'Air purifiers', 'Fans', 'Irons'] },
    ],
  },
  {
    id: 11,
    name: 'Wearables',
    slug: 'smartwatches',
    art: 'smartwatch',
    brands: ['Noise', 'boAt', 'Fire-Boltt', 'Amazfit', 'Apple'],
    groups: [
      { label: 'By use', items: ['Fitness tracking', 'Calling watches', 'Rugged', 'Under ₹3,000'] },
      { label: 'Bands', items: ['Silicone', 'Metal', 'Leather'] },
    ],
  },
  {
    id: 21,
    name: 'Gaming',
    slug: 'gaming',
    art: 'tv',
    brands: ['Sony', 'Microsoft', 'Nintendo', 'Logitech', 'Razer'],
    groups: [
      { label: 'Consoles', items: ['PlayStation', 'Xbox', 'Nintendo Switch', 'Handhelds'] },
      { label: 'Accessories', items: ['Controllers', 'Gaming headsets', 'Charging docks', 'Gift cards'] },
    ],
  },
  {
    id: 22,
    name: 'Baby Care',
    slug: 'baby-care',
    art: 'beauty',
    brands: ['Pampers', 'Himalaya', 'Mamaearth', 'Johnson’s', 'Philips Avent'],
    groups: [
      { label: 'Essentials', items: ['Diapers', 'Wipes', 'Baby lotion', 'Feeding bottles'] },
      { label: 'Gear', items: ['Strollers', 'Car seats', 'Cots', 'Baby monitors'] },
    ],
  },
  {
    id: 23,
    name: 'Pet Supplies',
    slug: 'pet-supplies',
    art: 'grocery',
    brands: ['Pedigree', 'Whiskas', 'Drools', 'Royal Canin', 'Trixie'],
    groups: [
      { label: 'Food', items: ['Dog food', 'Cat food', 'Treats', 'Aquarium food'] },
      { label: 'Care', items: ['Leashes & collars', 'Litter', 'Toys', 'Grooming'] },
    ],
  },
  {
    id: 24,
    name: 'Automotive',
    slug: 'automotive',
    art: 'sports',
    brands: ['Bosch', 'Michelin', 'MRF', '3M', 'Amaron'],
    groups: [
      { label: 'Car care', items: ['Car vacuum', 'Tyre inflators', 'Seat covers', 'Dashboard cameras'] },
      { label: 'Two-wheelers', items: ['Helmets', 'Riding gloves', 'Chain lube', 'Phone mounts'] },
    ],
  },
  {
    id: 25,
    name: 'Furniture',
    slug: 'furniture',
    art: 'home-kitchen',
    brands: ['Wakefit', 'Nilkamal', 'Durian', 'HomeTown', 'Pepperfry'],
    groups: [
      { label: 'Living', items: ['Sofas', 'Chairs', 'Coffee tables', 'TV units'] },
      { label: 'Bedroom', items: ['Beds', 'Wardrobes', 'Study tables', 'Mattresses'] },
    ],
  },
  {
    id: 5,
    name: 'Fashion & Lifestyle',
    slug: 'fashion-lifestyle',
    art: 'fashion',
    brands: ['Levi’s', 'Puma', 'Adidas', 'Titan', 'Biba'],
    groups: [
      { label: 'Wear', items: ['Shirts', 'Jeans', 'Running shoes', 'Kurtas'] },
      { label: 'Carry', items: ['Backpacks', 'Trolley bags', 'Sunglasses', 'Watches'] },
    ],
  },
  {
    id: 7,
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    art: 'beauty',
    brands: ['Mamaearth', 'Lakme', 'Philips', 'Nivea', 'Minimalist'],
    groups: [
      { label: 'Skin and hair', items: ['Face wash', 'Serums', 'Body lotion', 'Hair oil'] },
      { label: 'Grooming', items: ['Trimmers', 'Hair dryers', 'Electric toothbrushes', 'Perfume'] },
    ],
  },
  {
    id: 8,
    name: 'Books & Media',
    slug: 'books-media',
    art: 'books',
    brands: ['Penguin', 'HarperCollins', 'NCERT', 'Classmate', 'Amazon'],
    groups: [
      { label: 'Read', items: ['Bestsellers', 'Self-help', 'Biographies', 'E-readers'] },
      { label: 'Study', items: ['Exam guides', 'Textbooks', 'Notebooks', 'Colour pencils'] },
    ],
  },
  {
    id: 9,
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    art: 'sports',
    brands: ['Boldfit', 'Yonex', 'Nivia', 'SG', 'Strauss'],
    groups: [
      { label: 'Train', items: ['Yoga mats', 'Dumbbells', 'Resistance bands', 'Treadmills'] },
      { label: 'Play', items: ['Cricket', 'Football', 'Badminton', 'Cycles'] },
    ],
  },
  {
    id: 10,
    name: 'Grocery & Gourmet',
    slug: 'grocery-gourmet',
    art: 'grocery',
    brands: ['Tata', 'Aashirvaad', 'Amul', 'Fortune', 'Nescafe'],
    groups: [
      { label: 'Staples', items: ['Atta', 'Rice', 'Oil', 'Salt and spices'] },
      { label: 'Treats', items: ['Snacks', 'Coffee and tea', 'Honey', 'Dry fruits'] },
    ],
  },
]

/** Every department the catalogue knows about, including the ones without a chip. */
export const ALL_DEPARTMENT_COUNT = DEPARTMENTS.length

const SLUG_TO_ART: Record<string, CatalogArt> = {
  'mobiles-tablets': 'smartphone',
  mobiles: 'smartphone',
  tablets: 'tablet',
  'laptops-computers': 'laptop',
  'tvs-appliances': 'tv',
  'audio-headphones': 'earphones',
  'home-kitchen': 'home-kitchen',
  smartwatches: 'smartwatch',
  wearables: 'smartwatch',
  'fashion-lifestyle': 'fashion',
  fashion: 'fashion',
  'beauty-personal-care': 'beauty',
  beauty: 'beauty',
  'books-media': 'books',
  books: 'books',
  'sports-fitness': 'sports',
  sports: 'sports',
  'grocery-gourmet': 'grocery',
  grocery: 'grocery',
  gaming: 'tv',
  'baby-care': 'beauty',
  'pet-supplies': 'grocery',
  automotive: 'sports',
  furniture: 'home-kitchen',
}

const ID_TO_ART: Record<number, CatalogArt> = {
  1: 'smartphone',
  2: 'laptop',
  3: 'tv',
  4: 'earphones',
  5: 'fashion',
  6: 'home-kitchen',
  7: 'beauty',
  8: 'books',
  9: 'sports',
  10: 'grocery',
  11: 'smartwatch',
  21: 'tv',
  22: 'beauty',
  23: 'grocery',
  24: 'sports',
  25: 'home-kitchen',
}

/**
 * Pick the category image that best matches a product. `seed` (usually the
 * product id or title) deterministically picks between the two variants.
 */
export function placeholderFor(opts: {
  categoryId?: number | string | null
  slug?: string | null
  name?: string | null
  seed?: number | string | null
}): string {
  const { categoryId, slug, name, seed } = opts
  const variant = variantFor(seed ?? name ?? categoryId ?? slug)

  if (slug && SLUG_TO_ART[slug]) return artUrl(SLUG_TO_ART[slug], variant)

  const numericId = typeof categoryId === 'string' ? parseInt(categoryId, 10) : categoryId
  if (numericId && ID_TO_ART[numericId]) return artUrl(ID_TO_ART[numericId], variant)

  const haystack = (name || '').toLowerCase()
  if (/console|controller|playstation|xbox|nintendo|gaming/.test(haystack)) return artUrl('tv', variant)
  if (/diaper|baby|stroller|feeding bottle/.test(haystack)) return artUrl('beauty', variant)
  if (/\bpet\b|\bdog\b|\bcat\b|pedigree|whiskas|leash|litter/.test(haystack)) return artUrl('grocery', variant)
  if (/\bcar\b|tyre|tire|automotive|dashboard cam|windshield/.test(haystack)) return artUrl('sports', variant)
  if (/sofa|chair|table|furniture|wardrobe|bookshelf/.test(haystack)) return artUrl('home-kitchen', variant)
  if (/tab|ipad/.test(haystack)) return artUrl('tablet', variant)
  if (/phone|galaxy|redmi|moto|iphone|5g|pixel|oneplus/.test(haystack)) return artUrl('smartphone', variant)
  if (/laptop|macbook|aspire|thinkpad|ryzen|core i|notebook/.test(haystack)) return artUrl('laptop', variant)
  if (/\btv\b|qled|oled|television/.test(haystack)) return artUrl('tv', variant)
  if (/watch|band|colorfit|fitbit/.test(haystack)) return artUrl('smartwatch', variant)
  if (/pod|buds|headphone|earphone|airdopes|audio|speaker/.test(haystack)) return artUrl('earphones', variant)
  if (/shirt|dress|shoe|sneaker|jeans|kurta|saree|jacket|fashion/.test(haystack)) return artUrl('fashion', variant)
  if (/mixer|air fryer|kitchen|cook|kettle|fridge|washing|appliance/.test(haystack)) return artUrl('home-kitchen', variant)
  if (/perfume|serum|cream|lipstick|beauty|skincare|shampoo/.test(haystack)) return artUrl('beauty', variant)
  if (/book|novel|paperback|hardcover/.test(haystack)) return artUrl('books', variant)
  if (/dumbbell|yoga|fitness|sport|cricket|football|gym/.test(haystack)) return artUrl('sports', variant)
  if (/grocery|coffee|spice|dry fruit|nuts|oil|rice|atta/.test(haystack)) return artUrl('grocery', variant)

  return artUrl('smartphone', variant)
}

function variantFor(seed: number | string | null | undefined): number {
  if (seed === null || seed === undefined) return 0
  const text = String(seed)
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  return hash % 2
}

/**
 * The single gate for product imagery. Everything shown comes from our own
 * storage: a photo uploaded for the product, the picture the database picked
 * from Daybreak's set (in that theme), or the active theme's category art.
 * Any other address is replaced, so a dead external link is never shown.
 */
export function resolveProductImage(
  image: string | null | undefined,
  opts: { categoryId?: number | string | null; slug?: string | null; name?: string | null; seed?: number | string | null } = {},
): string {
  const stored = storedImage(image)
  if (image && (stored?.set === 'products' || (stored?.set === 'daybreak' && currentTheme() === 'macos-daybreak'))) {
    return image
  }
  const known = image ? GENERATED_URI_INDEX.get(image) : undefined
  if (known) return artUrl(known.category, known.variant)
  return placeholderFor(opts)
}

export function departmentBySlug(slug?: string | null): Department | undefined {
  return DEPARTMENTS.find((d) => d.slug === slug)
}

export function departmentById(id?: number | string | null): Department | undefined {
  const numeric = typeof id === 'string' ? parseInt(id, 10) : id
  return DEPARTMENTS.find((d) => d.id === numeric)
}

export function productsHref(id: number, slug: string): string {
  return `/products?categoryId=${id}&category=${slug}`
}
