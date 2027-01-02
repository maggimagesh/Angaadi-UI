import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { advanceOrderTracking, cancelOrder, getOrder, getOrderTracking, type Order, type OrderTracking as OrderTrackingData } from '../api/orders'

/** Everything the OrderDetailsPage screen does, without the markup, so each theme can draw it its own way. */
export function useOrderDetails() {
  const { orderId } = useParams<{ orderId: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [tracking, setTracking] = useState<OrderTrackingData | null>(null)
  const [trackingBusy, setTrackingBusy] = useState(false)
  const [trackingError, setTrackingError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) return
    let cancelled = false
    setLoading(true)
    Promise.all([getOrder(orderId), getOrderTracking(orderId)]).then(([orderRes, trackingRes]) => {
      if (cancelled) return
      if (orderRes.error || !orderRes.data) {
        setError(orderRes.error?.message || 'Order not found')
      } else {
        setOrder(orderRes.data)
        // Prefer the tracking endpoint; fall back to tracking embedded
        // in the order object.
        setTracking(trackingRes.data ?? orderRes.data.tracking ?? null)
      }
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [orderId])

  const refreshTracking = async () => {
    if (!orderId) return
    const [orderRes, trackingRes] = await Promise.all([
      getOrder(orderId),
      getOrderTracking(orderId),
    ])
    if (orderRes.data) setOrder(orderRes.data)
    setTracking(trackingRes.data ?? orderRes.data?.tracking ?? null)
  }

  const handleTrackingAction = async (action: 'advance' | 'cancel') => {
    if (!orderId || trackingBusy) return
    setTrackingBusy(true)
    setTrackingError(null)
    const res =
      action === 'advance' ? await advanceOrderTracking(orderId) : await cancelOrder(orderId)
    if (res.error) {
      setTrackingError(res.error.message)
      setTrackingBusy(false)
      return
    }
    if (res.data) setTracking(res.data)
    await refreshTracking()
    setTrackingBusy(false)
  }

  return {
    order,
    tracking,
    trackingBusy,
    trackingError,
    loading,
    error,
    handleTrackingAction,
  }
}
