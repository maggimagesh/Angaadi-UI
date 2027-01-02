import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/auth'
import { listOrders, type Order } from '../api/orders'

/** Everything the OrdersPage screen does, without the markup, so each theme can draw it its own way. */
export function useOrders() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    listOrders().then((res) => {
      if (cancelled) return
      if (res.error) setError(res.error.message)
      else setOrders(res.data || [])
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  return {
    isAuthenticated,
    orders,
    loading,
    error,
  }
}
