import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getOrder, getOrderTracking, type Order, type OrderTracking } from '../api/orders'

/** Everything the CheckoutConfirmation screen does, without the markup, so each theme can draw it its own way. */
export function useConfirmation() {
  const location = useLocation()
  const orderId = (location.state as { orderId?: string } | null)?.orderId

  const [order, setOrder] = useState<Order | null>(null)
  const [tracking, setTracking] = useState<OrderTracking | null>(null)
  const [loading, setLoading] = useState(!!orderId)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) return
    let cancelled = false
    setLoading(true)
    Promise.all([getOrder(orderId), getOrderTracking(orderId)]).then(([orderRes, trackingRes]) => {
      if (cancelled) return
      if (orderRes.error || !orderRes.data) {
        setError(orderRes.error?.message || 'Could not load this order')
      } else {
        setOrder(orderRes.data)
        setTracking(trackingRes.data ?? orderRes.data.tracking ?? null)
      }
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [orderId])

  return {
    orderId,
    order,
    tracking,
    loading,
    error,
  }
}
