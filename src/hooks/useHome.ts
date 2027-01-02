import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchCategories, fetchProductsByCategory } from '../api/products'
import type { Category, ProductItem } from '../api/products'
import { type CardProduct } from '../components/ProductCard'
import { storeCategoryInfo } from '../utils/categoryStorage'
import { DEPARTMENTS, artUrl, placeholderFor, resolveProductImage, productsHref } from '../data/catalog'
import { sampleDrops, samplePicks, type SampleProduct } from '../data/sampleCatalog'
import { useTheme } from '../theme/useTheme'

/** Categories the price-drop rail is drawn from. */
export const DEAL_CATEGORY_IDS = [1, 2, 3, 4]

/** Categories the recommendation strip is drawn from. */
export const PICK_CATEGORY_IDS = [11, 6, 4, 1, 2, 3]

export type HomeDepartment = {
  id: number
  name: string
  slug: string
  art: string
  count: number
}

export function sampleToCard(p: SampleProduct): CardProduct {
  return { ...p }
}

export function toCardProduct(item: ProductItem): CardProduct {
  const price = parseFloat(item.price) || 0
  const oldPrice = parseFloat(item.oldprice) || undefined
  return {
    id: item.id,
    title: item.productname,
    brand: item.brand,
    price,
    oldPrice: oldPrice && oldPrice > price ? oldPrice : undefined,
    discountPercent: item.discountpercent,
    image: resolveProductImage(item.imageurl, { categoryId: item.categoryid, name: item.productname, seed: item.id }),
    rating: parseFloat(item.starrating) || undefined,
    ratingsCount: item.ratingscount,
    stockCount: item.stock,
    inStock: item.stock > 0,
    freeDelivery: item.freedelivery,
    categoryId: item.categoryid,
    description: item.description,
    badge: item.badge,
  }
}

/** Deals refresh at 06:00 IST; the countdown says how long is left today. */
export function useCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  return useMemo(() => {
    const next = new Date(now)
    next.setHours(6, 0, 0, 0)
    if (next.getTime() <= now) next.setDate(next.getDate() + 1)
    const remaining = Math.max(0, next.getTime() - now)
    const pad = (n: number) => String(n).padStart(2, '0')
    return {
      h: pad(Math.floor(remaining / 3_600_000)),
      m: pad(Math.floor((remaining % 3_600_000) / 60_000)),
      s: pad(Math.floor((remaining % 60_000) / 1000)),
    }
  }, [now])
}

/** Everything the HomePage screen does, without the markup, so each theme can draw it its own way. */
export function useHome() {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const isRoyalNoir = theme === 'royal-noir'
  const isLiquid = theme === 'liquid-glass'
  const [heroDepartment, setHeroDepartment] = useState('1:mobiles-tablets')
  const [heroSearch, setHeroSearch] = useState('')
  const [heroSlide, setHeroSlide] = useState(0)
  const heroSlides = DEPARTMENTS.slice(0, 5)
  const slide = heroSlides[heroSlide]
  const countdown = useCountdown()

  const [departments, setDepartments] = useState<HomeDepartment[]>([])
  const [departmentsLoading, setDepartmentsLoading] = useState(true)
  const [departmentsError, setDepartmentsError] = useState<string | null>(null)

  const [deals, setDeals] = useState<CardProduct[]>([])
  const [dealsLoading, setDealsLoading] = useState(true)
  const [dealsError, setDealsError] = useState<string | null>(null)
  const [dealPage, setDealPage] = useState(0)

  const [picks, setPicks] = useState<CardProduct[]>([])
  const [picksLoading, setPicksLoading] = useState(true)

  const [alertEmail, setAlertEmail] = useState('')
  const [alertSet, setAlertSet] = useState(false)

  const hasLoaded = useRef(false)

  const loadDeals = async () => {
    setDealsLoading(true)
    setDealsError(null)
    try {
      const results = await Promise.all(
        DEAL_CATEGORY_IDS.map((id) =>
          fetchProductsByCategory(id, 1, 4).catch(() => ({ data: undefined }))
        )
      )
      const collected: ProductItem[] = []
      results.forEach((res) => {
        if (res.data?.products) collected.push(...res.data.products)
      })
      if (collected.length === 0) {
        // Live catalogue quiet: show the standing sample shelves instead
        // of an error banner. Same prices everywhere they appear.
        setDeals(sampleDrops(8).map(sampleToCard))
        return
      }
      // Deepest discount first — the section is called "price drops".
      collected.sort((a, b) => (b.discountpercent || 0) - (a.discountpercent || 0))
      setDeals(collected.map(toCardProduct))
    } catch {
      setDeals(sampleDrops(8).map(sampleToCard))
    } finally {
      setDealsLoading(false)
    }
  }

  const loadPicks = async () => {
    setPicksLoading(true)
    try {
      const results = await Promise.all(
        PICK_CATEGORY_IDS.map((id) =>
          fetchProductsByCategory(id, 1, 1).catch(() => ({ data: undefined }))
        )
      )
      const collected: ProductItem[] = []
      results.forEach((res) => {
        if (res.data?.products?.length) collected.push(res.data.products[0])
      })
      setPicks(
        collected.length
          ? collected.slice(0, 6).map(toCardProduct)
          : samplePicks(6).map(sampleToCard)
      )
    } catch {
      setPicks(samplePicks(6).map(sampleToCard))
    } finally {
      setPicksLoading(false)
    }
  }

  const loadDepartments = async () => {
    setDepartmentsLoading(true)
    setDepartmentsError(null)
    try {
      const response = await fetchCategories()
      if (response.error || !response.data) {
        setDepartmentsError(null)
        setDepartments(
          DEPARTMENTS.map((d) => ({ id: d.id, name: d.name, slug: d.slug, art: artUrl(d.art), count: 0 }))
        )
        return
      }
      const mapped = response.data
        .filter((c: Category) => c.isactive)
        .sort((a, b) => a.displayorder - b.displayorder)
        .slice(0, 6)
        .map((c: Category) => ({
          id: c.id,
          name: c.description || c.productname,
          slug: c.slug || String(c.id),
          art: placeholderFor({ categoryId: c.id, slug: c.slug, name: c.productname }),
          count: c.productcount || 0,
        }))
      setDepartments(mapped)
    } catch {
      setDepartmentsError(null)
      setDepartments(
        DEPARTMENTS.map((d) => ({ id: d.id, name: d.name, slug: d.slug, art: artUrl(d.art), count: 0 }))
      )
    } finally {
      setDepartmentsLoading(false)
    }
  }

  useEffect(() => {
    if (hasLoaded.current) return
    hasLoaded.current = true
    void loadDepartments()
    void loadDeals()
    void loadPicks()
  }, [])

  const dealWindow = deals.slice(dealPage * 4, dealPage * 4 + 4)
  const dealPages = Math.max(1, Math.ceil(deals.length / 4))
  const featured = deals[0]

  const openDepartment = (id: number, slug: string) => {
    storeCategoryInfo(id, slug)
    navigate(productsHref(id, slug))
  }

  return {
    navigate,
    isRoyalNoir,
    isLiquid,
    heroDepartment,
    setHeroDepartment,
    heroSearch,
    setHeroSearch,
    heroSlide,
    setHeroSlide,
    heroSlides,
    slide,
    countdown,
    departments,
    departmentsLoading,
    departmentsError,
    deals,
    dealsLoading,
    dealsError,
    dealPage,
    setDealPage,
    picks,
    picksLoading,
    alertEmail,
    setAlertEmail,
    alertSet,
    setAlertSet,
    loadDeals,
    loadDepartments,
    dealWindow,
    dealPages,
    featured,
    openDepartment,
  }
}
