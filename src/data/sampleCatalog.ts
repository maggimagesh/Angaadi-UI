import { artUrl, departmentById, type CatalogArt } from './catalog'

/**
 * The standing sample shelves.
 *
 * When the live catalogue does not answer (or answers empty), the shop
 * quietly falls back to these instead of showing an error banner: same
 * prices, ratings and stock on every screen, so a product costs the same
 * on the home rail, the listing, its page and in the basket. Ids live in
 * a high range (9xxxxx) that cannot collide with real catalogue ids, and
 * the product page resolves them locally.
 */

export type SampleProduct = {
  id: number
  categoryId: number
  title: string
  brand: string
  price: number
  oldPrice: number
  discountPercent: number
  rating: number
  ratingsCount: number
  stockCount: number
  inStock: boolean
  freeDelivery: boolean
  image: string
  description: string
  badge?: string
}

type Seed = [title: string, brand: string, price: number, oldPrice: number, rating: number, stock?: number]

const SEEDS: Record<number, { art: CatalogArt; items: Seed[] }> = {
  1: {
    art: 'smartphone',
    items: [
      ['Galaxy A55 5G · 8 GB / 256 GB', 'Samsung', 26999, 32999, 4.5],
      ['Moto G85 5G · 12 GB / 256 GB', 'Motorola', 18999, 23999, 4.4],
      ['Redmi Note 14 Pro · 8 GB / 256 GB', 'Redmi', 21999, 27999, 4.3],
      ['OnePlus Nord 4 · 8 GB / 256 GB', 'OnePlus', 27999, 32999, 4.6],
      ['Pixel 8a · 8 GB / 128 GB', 'Google', 37999, 52999, 4.7],
      ['Nokia G42 5G · 6 GB / 128 GB', 'Nokia', 12499, 16999, 4.1],
      ['Galaxy Tab A9+ · 8 GB / 128 GB', 'Samsung', 20999, 27999, 4.4],
      ['Redmi Pad Pro · 8 GB / 256 GB', 'Redmi', 22999, 28999, 4.5],
    ],
  },
  2: {
    art: 'laptop',
    items: [
      ['Aspire 5 · Ryzen 5 / 16 GB / 512 GB', 'Acer', 42990, 58990, 4.4],
      ['Pavilion 14 · Core i5 / 16 GB / 512 GB', 'HP', 56990, 72990, 4.5],
      ['IdeaPad Slim 3 · Ryzen 7 / 16 GB', 'Lenovo', 48990, 64990, 4.3],
      ['Inspiron 15 · Core i5 / 16 GB / 1 TB', 'Dell', 52990, 68990, 4.4],
      ['Vivobook 15 · Core i3 / 8 GB / 512 GB', 'Asus', 36990, 47990, 4.2],
      ['Swift Go 14 · Core Ultra 5 / 16 GB', 'Acer', 64990, 82990, 4.6],
      ['ThinkPad E14 · Ryzen 5 / 16 GB', 'Lenovo', 61990, 79990, 4.7],
      ['Victus 15 · RTX 4050 / 16 GB', 'HP', 71990, 92990, 4.5],
      // Sample price. Last in the list so the ids above it never move.
      ['MacBook Air M3 · 13-inch / 16 GB / 512 GB', 'Apple', 114900, 134900, 4.8, 12],
    ],
  },
  3: {
    art: 'tv',
    items: [
      ['55" QLED 4K Google TV', 'Hisense', 38999, 64999, 4.5],
      ['43" Crystal 4K UHD TV', 'Samsung', 28999, 45999, 4.4],
      ['65" OLED evo 4K TV', 'LG', 114999, 169999, 4.8],
      ['32" HD Ready Smart TV', 'Redmi', 12499, 19999, 4.2],
      ['55" Bravia XR 4K TV', 'Sony', 72999, 99999, 4.7],
      ['43" 4K Fire TV Edition', 'Hisense', 23999, 38999, 4.3],
      ['50" QLED 4K Dolby Vision TV', 'Redmi', 32999, 54999, 4.4],
      ['75" ULED 4K Mini-LED TV', 'Hisense', 89999, 139999, 4.6],
    ],
  },
  4: {
    art: 'earphones',
    items: [
      ['Airdopes 141 · 42 h case', 'boAt', 1499, 4490, 4.2],
      ['WH-CH520 Wireless Headphones', 'Sony', 4490, 7990, 4.5],
      ['Tune 770NC Over-Ear ANC', 'JBL', 5999, 9999, 4.4],
      ['Buds VS104 Pro · ANC', 'Noise', 1799, 4999, 4.1],
      ['HD 450BT Over-Ear', 'Sennheiser', 7990, 14990, 4.6],
      ['Stone 1200F Speaker · 14 W', 'boAt', 3999, 7990, 4.3],
      ['WF-C510 True Wireless', 'Sony', 4990, 8990, 4.4],
      ['Flip 6 Portable Speaker', 'JBL', 9499, 13999, 4.7],
    ],
  },
  6: {
    art: 'home-kitchen',
    items: [
      ['750 W Mixer Grinder · 3 jars', 'Philips', 3295, 5495, 4.4],
      ['5.5 L Air Fryer · digital', 'Philips', 8995, 14995, 4.5],
      ['Induction Cooktop · 2100 W', 'Prestige', 2899, 4995, 4.3],
      ['Robot Vacuum · LiDAR mapping', 'Havells', 24999, 39999, 4.4],
      ['Electric Kettle · 1.8 L steel', 'Butterfly', 1199, 2499, 4.2],
      ['Air Purifier · HEPA-13', 'Philips', 12995, 21995, 4.5],
      ['Steam Iron · 2000 W ceramic', 'Bajaj', 1499, 2999, 4.1],
      ['Tower Fan · 110 W remote', 'Havells', 4499, 7499, 4.3],
    ],
  },
  5: {
    art: 'fashion',
    items: [
      ['Allen Solly Men Regular Fit Cotton Casual Shirt', 'Allen Solly', 1099, 2199, 4.2],
      ['Van Heusen Men Slim Fit Formal Shirt', 'Van Heusen', 1299, 2499, 4.3],
      ['Levi’s Men 511 Slim Fit Jeans', 'Levi’s', 2299, 3999, 4.4],
      ['Puma Men Running Shoes', 'Puma', 2799, 4999, 4.3],
      ['Adidas Men Ultraboost Light Running Shoes', 'Adidas', 11999, 17999, 4.6],
      ['Nike Women Revolution 7 Running Shoes', 'Nike', 3695, 4999, 4.4],
      ['Fastrack Analog Watch for Men', 'Fastrack', 1495, 2499, 4.3],
      ['Titan Karishma Analog Watch for Women', 'Titan', 2995, 3999, 4.5],
    ],
  },
  7: {
    art: 'beauty',
    items: [
      ['Mamaearth Vitamin C Face Wash 100ml', 'Mamaearth', 259, 349, 4.2],
      ['Minimalist 10% Niacinamide Face Serum 30ml', 'Minimalist', 545, 599, 4.4],
      ['Lakme Absolute Perfect Radiance Day Cream 50g', 'Lakme', 399, 499, 4.1],
      ['Philips BT3101 Beard Trimmer', 'Philips', 1195, 1999, 4.3],
      ['Mi Beard Trimmer 2C with Fast Charging', 'Mi', 999, 1699, 4.2],
      ['Dyson Supersonic Hair Dryer', 'Dyson', 32900, 35799, 4.7],
      ['Philips HP8120 Hair Dryer 1200W', 'Philips', 895, 1399, 4.3],
      ['Nivea Body Lotion', 'Nivea', 299, 449, 4.4],
    ],
  },
  8: {
    art: 'books',
    items: [
      ['Atomic Habits by James Clear', 'Penguin', 499, 809, 4.7],
      ['The Psychology of Money by Morgan Housel', 'Jaico', 299, 499, 4.6],
      ['Rich Dad Poor Dad by Robert Kiyosaki', 'Plata', 349, 609, 4.5],
      ['NCERT Class 10 Science Textbook', 'NCERT', 145, 179, 4.6],
      ['Quantitative Aptitude for Competitive Exams by R.S. Aggarwal', 'S Chand', 545, 749, 4.5],
      ['Indian Polity by M. Laxmikanth', 'McGraw Hill', 895, 1199, 4.7],
      ['Wings of Fire: An Autobiography of A.P.J. Abdul Kalam', 'Universities Press', 299, 459, 4.7],
      ['The Alchemist by Paulo Coelho', 'HarperCollins', 299, 399, 4.5],
    ],
  },
  9: {
    art: 'sports',
    items: [
      ['Boldfit Anti-Skid Yoga Mat 6mm with Strap', 'Boldfit', 549, 1499, 4.2],
      ['Kore PVC Hex Dumbbells 5kg Pair', 'Kore', 799, 1599, 4.3],
      ['Strauss Resistance Bands Set of 5', 'Strauss', 399, 999, 4.1],
      ['SG Kashmir Willow Cricket Bat', 'SG', 1499, 2499, 4.3],
      ['Nivia Storm Football', 'Nivia', 649, 999, 4.2],
      ['Yonex GR 303 Badminton Racquet', 'Yonex', 1290, 2099, 4.4],
      ['Hero Sprint MTB Cycle 27.5T', 'Hero', 12499, 17699, 4.1],
      ['Boldfit Gym Gloves with Wrist Support', 'Boldfit', 349, 799, 4.2],
    ],
  },
  10: {
    art: 'grocery',
    items: [
      ['Tata Salt Iodised', 'Tata', 28, 39, 4.6],
      ['Aashirvaad Shudh Chakki Atta', 'Aashirvaad', 445, 539, 4.5],
      ['Fortune Sunlite Refined Sunflower Oil', 'Fortune', 699, 899, 4.4],
      ['Tata Tea Gold', 'Tata Tea', 499, 649, 4.5],
      ['Nescafe Classic Instant Coffee', 'Nescafe', 545, 689, 4.6],
      ['Amul Pure Ghee', 'Amul', 649, 749, 4.7],
      ['Haldiram’s Nagpur Aloo Bhujia', 'Haldiram’s', 249, 299, 4.5],
      ['Maggi 2-Minute Masala Noodles', 'Maggi', 168, 199, 4.6],
    ],
  },
  11: {
    art: 'smartwatch',
    items: [
      ['ColorFit Pro 5 · AMOLED', 'Noise', 2999, 7999, 4.3],
      ['Wave Call 3 · BT calling', 'boAt', 1799, 7990, 4.1],
      ['Fire-Boltt Ninja Call Pro', 'Fire-Boltt', 1299, 9999, 4.0],
      ['Amazfit GTS 4 Mini', 'Amazfit', 6999, 10999, 4.5],
      ['Watch Series 9 · 45 mm GPS', 'Apple', 41900, 45900, 4.8],
      ['ColorFit Vision 3 · 1.96"', 'Noise', 3499, 8999, 4.4],
      ['Ultima Chrono · metal strap', 'boAt', 2499, 9990, 4.2],
      ['Amazfit Bip 5 · 10-day battery', 'Amazfit', 7499, 12999, 4.4],
    ],
  },
  21: {
    art: 'tv',
    items: [
      ['DualSense Wireless Controller', 'Sony', 5490, 6390, 4.7],
      ['Xbox Wireless Controller', 'Microsoft', 5390, 5990, 4.6],
      ['Joy-Con Pair · Neon', 'Nintendo', 6499, 7999, 4.5],
      ['G304 Lightspeed Mouse', 'Logitech', 2995, 3995, 4.6],
      ['BlackShark V2 Headset', 'Razer', 7999, 11999, 4.4],
      ['Pulse 3D Wireless Headset', 'Sony', 8990, 10990, 4.5],
      ['Kishi V2 Mobile Controller', 'Razer', 7499, 9999, 4.3],
      ['F310 Gamepad', 'Logitech', 1595, 2295, 4.2],
    ],
  },
  22: {
    art: 'beauty',
    items: [
      ['Baby Diaper Pants · M, 76 count', 'Pampers', 1099, 1599, 4.5],
      ['Baby Wipes · 72 count, pack of 3', 'Himalaya', 299, 450, 4.4],
      ['Baby Lotion · 400 ml', 'Mamaearth', 349, 499, 4.3],
      ['Feeding Bottle · 250 ml anti-colic', 'Philips Avent', 549, 799, 4.6],
      ['Baby Shampoo · 200 ml', 'Himalaya', 189, 260, 4.4],
      ['Diaper Rash Cream · 50 g', 'Mamaearth', 249, 349, 4.3],
      ['Baby Carrier · 3.5–15 kg', 'Philips Avent', 2999, 4499, 4.4],
      ['Cotton Onesies · pack of 5', 'Pampers', 799, 1299, 4.2],
    ],
  },
  23: {
    art: 'grocery',
    items: [
      ['Adult Dog Food · 10 kg', 'Pedigree', 1899, 2499, 4.5],
      ['Cat Food · Ocean Fish 3 kg', 'Whiskas', 1149, 1499, 4.4],
      ['Puppy Food · 3 kg', 'Drools', 749, 999, 4.3],
      ['Cat Litter · 10 L clumping', 'Trixie', 649, 899, 4.2],
      ['Dog Leash & Collar Set', 'Trixie', 499, 799, 4.3],
      ['Kitten Food · 1.2 kg', 'Royal Canin', 899, 1150, 4.6],
      ['Aquarium Fish Food · 100 g', 'Drools', 199, 299, 4.1],
      ['Dog Treats · Dentastix 28 pack', 'Pedigree', 549, 750, 4.5],
    ],
  },
  24: {
    art: 'sports',
    items: [
      ['Car Vacuum · 12 V handheld', 'Bosch', 2499, 3999, 4.3],
      ['Tyre Inflator · digital gauge', 'Michelin', 1999, 3299, 4.4],
      ['Dashboard Camera · 2K GPS', 'Bosch', 8999, 14999, 4.5],
      ['Riding Gloves · knuckle guard', 'MRF', 899, 1499, 4.2],
      ['Chain Lube · 500 ml', 'Bosch', 449, 699, 4.4],
      ['Full-Face Helmet · ISI', 'MRF', 1799, 2999, 4.3],
      ['Car Seat Cover Set · 5-seater', 'Michelin', 3499, 5999, 4.1],
      ['Jump Starter · 12000 mAh', 'Bosch', 5499, 8999, 4.5],
    ],
  },
  25: {
    art: 'home-kitchen',
    items: [
      ['3-Seater Fabric Sofa', 'Wakefit', 24999, 42999, 4.4],
      ['Ergonomic Office Chair', 'Nilkamal', 8999, 15999, 4.3],
      ['Queen Bed · engineered wood', 'Durian', 21999, 34999, 4.4],
      ['Coffee Table · walnut finish', 'HomeTown', 6499, 11999, 4.2],
      ['4-Door Wardrobe · mirror', 'Nilkamal', 18999, 29999, 4.3],
      ['Memory Foam Mattress · Queen', 'Wakefit', 12999, 22999, 4.5],
      ['Bookshelf · 5 tiers', 'Pepperfry', 7999, 13999, 4.2],
      ['Dining Set · 4 seater', 'HomeTown', 16999, 27999, 4.3],
    ],
  },
}

const VARIANTS = ['', ' · 2025 edition', ' · festive pack']

function buildCategory(categoryId: number): SampleProduct[] {
  const seed = SEEDS[categoryId] ?? SEEDS[1]
  const out: SampleProduct[] = []
  seed.items.forEach(([title, brand, price, oldPrice, rating, fixedStock], i) => {
    VARIANTS.forEach((suffix, v) => {
      const p = Math.round((price * (1 + v * 0.04)) / 10) * 10 - 1
      const old = Math.round((oldPrice * (1 + v * 0.04)) / 10) * 10 - 1
      const stock = fixedStock ?? ((i + v) % 9 === 8 ? 0 : 3 + ((i * 7 + v * 11) % 26))
      out.push({
        id: 900000 + categoryId * 1000 + i * 10 + v,
        categoryId,
        title: title + suffix,
        brand,
        price: p,
        oldPrice: old,
        discountPercent: Math.round(((old - p) / old) * 100),
        rating: Math.min(4.9, rating + (v === 1 ? 0.1 : 0)),
        ratingsCount: 120 + ((i * 137 + v * 53) % 4200),
        stockCount: stock,
        inStock: stock > 0,
        freeDelivery: p >= 499,
        image: artUrl(seed.art, i + v),
        description: `${title} — checked at the counter, GST invoice in the box, brand warranty across India.`,
        badge: v === 0 && i === 0 ? 'Counter pick' : undefined,
      })
    })
  })
  return out
}

const cache = new Map<number, SampleProduct[]>()

export function sampleProductsForCategory(categoryId: number): SampleProduct[] {
  if (!cache.has(categoryId)) cache.set(categoryId, buildCategory(categoryId))
  return cache.get(categoryId)!
}

export function sampleShelfCount(categoryId: number): number {
  return sampleProductsForCategory(categoryId).filter((p) => p.inStock).length
}

export function sampleProductById(id: number): SampleProduct | undefined {
  for (const categoryId of Object.keys(SEEDS).map(Number)) {
    const found = sampleProductsForCategory(categoryId).find((p) => p.id === id)
    if (found) return found
  }
  return undefined
}

/** Deepest honest discounts first — the "Fresh drops" rail. */
export function sampleDrops(count = 8): SampleProduct[] {
  return [1, 2, 3, 4]
    .flatMap((id) =>
      sampleProductsForCategory(id).filter((p) => p.inStock && p.id % 10 === 0)
    )
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, count)
}

export function samplePicks(count = 6): SampleProduct[] {
  return [11, 6, 4, 1, 2, 3]
    .map((id) => sampleProductsForCategory(id).find((p) => p.inStock && p.id % 10 === 0))
    .filter((p): p is SampleProduct => Boolean(p))
    .slice(0, count)
}

/** Product-page shape for a sample product, matching the API detail payload. */
export function sampleProductDetail(id: number, categoryId: number) {
  const p = sampleProductById(id) ?? sampleProductsForCategory(categoryId)[0]
  const dept = departmentById(p.categoryId)
  return {
    id: p.id,
    categoryid: p.categoryId,
    productname: p.title,
    description: p.description,
    imageurl: p.image,
    badge: p.badge ?? '',
    price: String(p.price),
    oldprice: String(p.oldPrice),
    ratingscount: p.ratingsCount,
    starrating: String(p.rating),
    brand: p.brand,
    stock: p.stockCount,
    slug: dept?.slug ?? '',
    discountpercent: p.discountPercent,
    freedelivery: p.freeDelivery,
    isactive: true,
    created_at: '',
    updated_at: '',
    productdetails:
      'Every unit is opened-checked at the counter before dispatch: seal, serial number and accessories verified against the invoice. What you see on this page is what reaches your door.',
    keyfeatures: {
      'Key Features': [
        'GST invoice with serial number, in the box',
        'Brand warranty honoured across India',
        '14-day doorstep returns, no questions',
        'EMI from 3 to 24 months at checkout',
      ],
    },
    categories: {
      id: p.categoryId,
      categoryname: dept?.name ?? 'Shelves',
      description: dept?.name ?? 'Shelves',
      slug: dept?.slug ?? '',
      badge: '',
      imageurl: '',
    },
    specifications: [
      {
        id: 'sample',
        productid: p.id,
        screensize: '',
        ram: '',
        battery: '',
        operating_system: '',
        waterresistance: '',
        storage: '',
        camera: '',
        processor: '',
        displaytype: '',
        connectivity: '',
      },
    ],
  }
}
