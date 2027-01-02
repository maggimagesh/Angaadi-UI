import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchProductById, fetchProductsByCategory, type ProductItem } from '../api/products'
import { useCartStore } from '../store/cart'
import { useUIStore } from '../store/ui'
import { useWishlistStore } from '../store/wishlist'
import { useCompareStore } from '../store/compare'
import { resolveProductImage } from '../data/catalog'
import { sampleProductDetail, sampleProductsForCategory } from '../data/sampleCatalog'
import { useTheme } from '../theme/useTheme'
import { storeCategoryInfo, getCategoryInfo } from '../utils/categoryStorage'

export interface ProductDetail {
  id: number
  categoryid: number
  productname: string
  description: string
  imageurl: string
  badge: string
  price: string
  oldprice: string
  ratingscount: number
  starrating: string
  brand: string
  stock: number
  slug: string
  discountpercent: number
  freedelivery: boolean
  isactive: boolean
  created_at: string
  updated_at: string
  productdetails: string
  keyfeatures: { 'Key Features': string[] }
  categories: {
    id: number
    categoryname: string
    description: string
    slug: string
    badge: string
    imageurl: string
  }
  specifications: Array<{
    id: string
    productid: number
    screensize: string
    ram: string
    battery: string
    operating_system: string
    waterresistance: string
    storage: string
    camera: string
    processor: string
    displaytype: string
    connectivity: string
  }>
}

export const STORAGE_OPTIONS = [
  { value: '256GB', premium: 0 },
  { value: '512GB', premium: 20000 },
  { value: '1TB', premium: 40000 },
]

export const COLOUR_OPTIONS = ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium']

/** Everything the ProductDetails screen does, without the markup, so each theme can draw it its own way. */
export function useProductDetails() {
  const { theme } = useTheme()
  const isLiquid = theme === 'liquid-glass'
  const { categoryId, productId } = useParams<{ categoryId: string; productId: string }>()
  const navigate = useNavigate()

  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [imageIndex, setImageIndex] = useState(0)
  const [storage, setStorage] = useState('256GB')
  const [colour, setColour] = useState(COLOUR_OPTIONS[0])
  const [quantity, setQuantity] = useState(1)
  const [related, setRelated] = useState<ProductItem[]>([])

  const addByProductId = useCartStore((s) => s.addByProductId)
  const openSuccess = useUIStore((s) => s.openSuccess)
  const wishItems = useWishlistStore((s) => s.items)
  const wishToggle = useWishlistStore((s) => s.toggle)
  const compareItems = useCompareStore((s) => s.items)
  const compareToggle = useCompareStore((s) => s.toggle)

  const loadProduct = useCallback(async () => {
    if (!categoryId || !productId) {
      setError('Invalid product parameters')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const response = await fetchProductById(categoryId, productId)
      if (response.error || !response.data) {
        // Standing sample shelf: the page still opens, priced exactly as
        // it was on the listing. No error banner, no endpoint names.
        const sample = sampleProductDetail(
          parseInt(productId, 10) || 0,
          parseInt(categoryId, 10) || 1
        ) as ProductDetail
        setProduct(sample)
        storeCategoryInfo(sample.categoryid, sample.categories?.slug)
      } else if (response.data) {
        const data = response.data as ProductDetail
        // The catalogue stores features as a plain list.
        if (Array.isArray(data.keyfeatures)) data.keyfeatures = { 'Key Features': data.keyfeatures }
        setProduct(data)
        storeCategoryInfo(data.categoryid || parseInt(categoryId, 10), data.categories?.slug)
      }
    } catch {
      const sample = sampleProductDetail(
        parseInt(productId, 10) || 0,
        parseInt(categoryId, 10) || 1
      ) as ProductDetail
      setProduct(sample)
    } finally {
      setLoading(false)
    }
  }, [categoryId, productId])

  useEffect(() => {
    void loadProduct()
  }, [loadProduct])

  // "Compared with these" reads the same by-category call the listing uses.
  useEffect(() => {
    if (!product) return
    let stale = false
    void fetchProductsByCategory(product.categoryid, 1, 8)
      .then((res) => {
        if (stale) return
        const live = (res.data?.products ?? []).filter((p) => p.id !== product.id)
        if (live.length) {
          setRelated(live.slice(0, 4))
        } else {
          setRelated(
            sampleProductsForCategory(product.categoryid)
              .filter((p) => p.id !== product.id && p.inStock)
              .slice(0, 4)
              .map(
                (p) =>
                  ({
                    id: p.id,
                    categoryid: p.categoryId,
                    productname: p.title,
                    price: String(p.price),
                    imageurl: p.image,
                    starrating: String(p.rating),
                  }) as ProductItem
              )
          )
        }
      })
      .catch(() => undefined)
    return () => {
      stale = true
    }
  }, [product])

  const images = useMemo(() => {
    if (!product) return []
    const primary =
      resolveProductImage(product.imageurl, { categoryId: product.categoryid, name: product.productname, seed: product.id })
    // The API exposes one image per product; the strip still renders so the
    // gallery geometry is stable when more arrive.
    if (!isLiquid) return [primary]
    // Tahoe window gallery: three framed views of the same shelf art.
    const variants = sampleProductsForCategory(product.categoryid)
      .slice(0, 2)
      .map((p) => p.image)
    return [primary, ...variants.filter((v) => v !== primary)].slice(0, 3)
  }, [product, isLiquid])

  const specRows = useMemo(() => {
    if (!product?.specifications?.length) return []
    const s = product.specifications[0]
    const rows: { label: string; value: string }[] = []
    if (s.displaytype || s.screensize) {
      rows.push({ label: 'Display', value: [s.screensize, s.displaytype].filter(Boolean).join(' · ') })
    }
    if (s.processor) rows.push({ label: 'Processor', value: s.processor })
    if (s.ram) rows.push({ label: 'Memory', value: `${s.ram} GB RAM · ${storage} storage` })
    if (s.camera) rows.push({ label: 'Camera', value: s.camera })
    if (s.battery) rows.push({ label: 'Battery', value: s.battery })
    if (s.operating_system) rows.push({ label: 'Software', value: s.operating_system })
    if (s.connectivity) rows.push({ label: 'Connectivity', value: s.connectivity })
    if (s.waterresistance) rows.push({ label: 'Water resistance', value: s.waterresistance })
    return rows
  }, [product, storage])

  const price = useMemo(() => {
    if (!product) return 0
    const base = parseFloat(product.price) || 0
    return base + (STORAGE_OPTIONS.find((s) => s.value === storage)?.premium ?? 0)
  }, [product, storage])

  const oldPrice = product ? parseFloat(product.oldprice) || 0 : 0
  const savings = oldPrice > price ? oldPrice - price : 0
  const rating = product ? parseFloat(product.starrating) || 0 : 0
  const ratingsCount = product?.ratingscount ?? 0
  const inStock = (product?.stock ?? 0) > 0
  const lowStock = inStock && (product?.stock ?? 0) <= 10

  const wishlisted = product ? wishItems.some((i) => i.id === product.id) : false
  const comparing = product ? compareItems.some((i) => i.id === product.id) : false

  const backToCategory = () => {
    const info = getCategoryInfo()
    if (info?.categorySlug) navigate(`/products?categoryId=${info.categoryId}&category=${info.categorySlug}`)
    else navigate('/products')
  }

  const addToCart = () => {
    if (!product) return
    void addByProductId(product.id, quantity, {
      name: product.productname,
      image: images[0],
      brand: product.brand,
      price,
      oldPrice: oldPrice || undefined,
      discountPercent: product.discountpercent,
      freeDelivery: product.freedelivery,
    })
    openSuccess(isLiquid || theme === 'macos-daybreak' ? 'Added to your basket' : 'Added to cart')
  }

  return {
    isLiquid,
    navigate,
    product,
    loading,
    error,
    imageIndex,
    setImageIndex,
    storage,
    setStorage,
    colour,
    setColour,
    quantity,
    setQuantity,
    related,
    openSuccess,
    wishToggle,
    compareToggle,
    loadProduct,
    images,
    specRows,
    price,
    oldPrice,
    savings,
    rating,
    ratingsCount,
    inStock,
    lowStock,
    wishlisted,
    comparing,
    backToCategory,
    addToCart,
  }
}
