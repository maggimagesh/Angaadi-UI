import { useEffect, useMemo, useState } from 'react'
import type { ShoeWidth, ShoeSizeValue } from '../api/shoeSize'

export type ShoeSelection = { size: ShoeSizeValue; width: ShoeWidth }

export type ShoesModalProps = {
  open: boolean
  onClose: () => void
  onSave: (selection: ShoeSelection) => void
  initialValue?: ShoeSelection | null
  shoeSizes: ShoeSizeValue[]
  widths: ShoeWidth[]
  loading?: boolean
  error?: string | null
}

/** Everything the ShoesModal screen does, without the markup, so each theme can draw it its own way. */
export function useShoes({ open, initialValue = null, shoeSizes = [], widths = [] }: Pick<ShoesModalProps, 'open' | 'initialValue' | 'shoeSizes' | 'widths'>) {
  const [selectedSize, setSelectedSize] = useState<ShoeSizeValue | null>(null)
  const [selectedWidth, setSelectedWidth] = useState<ShoeWidth | null>(null)

  useEffect(() => {
    if (open) {
      const normalizedInitialSize = initialValue?.size ?? null
      const availableWidths = widths.length > 0 ? widths : []
      const initialWidth = initialValue?.width && availableWidths.includes(initialValue.width)
        ? initialValue.width
        : availableWidths[0] ?? null
      setSelectedSize(normalizedInitialSize)
      setSelectedWidth(initialWidth)
    }
  }, [open, initialValue, widths])

  useEffect(() => {
    if (!open) return
    if (selectedWidth && widths.includes(selectedWidth)) {
      return
    }
    const fallbackWidth = initialValue?.width && widths.includes(initialValue.width)
      ? initialValue.width
      : widths[0] ?? null
    setSelectedWidth(fallbackWidth)
  }, [open, widths, selectedWidth, initialValue?.width])

  const normalizedSizes = useMemo(() => {
    if (!Array.isArray(shoeSizes)) return []
    return [...shoeSizes]
      .map(size => size)
      .sort((a, b) => {
        const aNum = Number(a)
        const bNum = Number(b)
        const aIsNumber = !Number.isNaN(aNum)
        const bIsNumber = !Number.isNaN(bNum)
        if (aIsNumber && bIsNumber) {
          return aNum - bNum
        }
        if (aIsNumber) return -1
        if (bIsNumber) return 1
        return a.localeCompare(b)
      })
  }, [shoeSizes])

  const canSave = useMemo(() => {
    if (!selectedWidth || !selectedSize) return false
    if (!initialValue) return true
    return selectedWidth !== initialValue.width || selectedSize !== initialValue.size
  }, [selectedSize, selectedWidth, initialValue])

  return {
    selectedSize,
    setSelectedSize,
    selectedWidth,
    setSelectedWidth,
    normalizedSizes,
    canSave,
  }
}
