import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadRazorpayCheckout, type RazorpayHandlerResponse } from '../lib/razorpay'
import { useCartStore } from '../store/cart'
import { useAuthStore } from '../store/auth'
import { SLOT_FEES, calculateSummary, lineTotal } from '../lib/pricing'
import { resolveProductImage } from '../data/catalog'
import { listAddresses, createAddress, type Address, type AddressInput } from '../api/address'
import { createOrder, type Order } from '../api/orders'
import { createRazorpayOrder, verifyRazorpayPayment, cancelRazorpayOrder, type RazorpaySession } from '../api/payments'

export type Slot = { id: string; day: string; window: string; note: string; fee: number }

export const SLOTS: Slot[] = [
  { id: 'standard', day: 'Tuesday', window: '09:00 – 13:00', note: 'Standard, tracked', fee: SLOT_FEES.standard },
  { id: 'evening', day: 'Tuesday', window: '18:00 – 21:00', note: 'Evening window', fee: SLOT_FEES.evening },
  { id: 'priority', day: 'Monday', window: 'before 12:00', note: 'Next-day, priority handling', fee: SLOT_FEES.priority },
]

export type PaymentMethod = 'razorpay' | 'cod'

export const EMPTY_ADDRESS: AddressInput = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
}

/** Everything the CheckoutPage screen does, without the markup, so each theme can draw it its own way. */
export function useCheckout() {
  const navigate = useNavigate()
  const items = useCartStore((s) => s.items)
  const fetchServerCart = useCartStore((s) => s.fetchServerCart)
  const totalItems = useCartStore((s) => s.totalItems)()
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  const [step, setStep] = useState<1 | 2 | 3>(1)

  /* ── addresses ─────────────────────────────────────────────────────── */
  const [addresses, setAddresses] = useState<Address[]>([])
  const [addressesLoading, setAddressesLoading] = useState(true)
  const [addressesError, setAddressesError] = useState<string | null>(null)
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState<AddressInput>(EMPTY_ADDRESS)
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof AddressInput, string>>>({})
  const [savingAddress, setSavingAddress] = useState(false)

  const [slot, setSlot] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay')

  /* ── order + payment ──────────────────────────────────────────────── */
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null)
  const [razorpaySession, setRazorpaySession] = useState<RazorpaySession | null>(null)
  const [gatewayFallbackReason, setGatewayFallbackReason] = useState<string | null>(null)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)
  const [paymentFailed, setPaymentFailed] = useState(false)
  const [paymentFailedReason, setPaymentFailedReason] = useState<string | null>(null)
  const [capturing, setCapturing] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    void fetchServerCart()
  }, [fetchServerCart])

  useEffect(() => {
    if (!isAuthenticated) {
      setAddressesLoading(false)
      return
    }
    let cancelled = false
    setAddressesLoading(true)
    listAddresses().then((res) => {
      if (cancelled) return
      if (res.error) {
        setAddressesError(res.error.message)
      } else {
        const list = res.data || []
        setAddresses(list)
        const preferred = list.find((a) => a.isDefault) ?? list[0]
        if (preferred) setSelectedAddressId(preferred.id)
        else setShowAddForm(true)
      }
      setAddressesLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  const chosenSlot = SLOTS.find((s) => s.id === slot)
  // Shared pricing: GST is included in item prices, so the amount to pay
  // is subtotal + delivery (base fee + slot fee) — never plus GST again.
  const pricing = calculateSummary(
    items.map((item) => ({
      price: item.price,
      oldPrice: item.oldPrice,
      qty: item.qty,
      freeDelivery: item.freeDelivery,
    })),
    slot
  )
  const subtotal = pricing.subtotal
  const savings = pricing.youSave
  const deliveryFee = pricing.deliveryFee
  const tax = pricing.taxIncluded
  const total = pricing.total

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? null
  const addressSaved = !!selectedAddress

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof AddressInput, string>> = {}
    if (!form.fullName.trim()) errors.fullName = 'Enter the name on the door.'
    if (!/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) errors.phone = 'Enter a 10-digit mobile number.'
    if (!form.line1.trim()) errors.line1 = 'Enter the flat and street.'
    if (!form.city.trim()) errors.city = 'Enter the city.'
    if (!form.state.trim()) errors.state = 'Enter the state.'
    if (!/^\d{6}$/.test(form.pincode.trim())) errors.pincode = 'A pin code is six digits.'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const saveNewAddress = async () => {
    if (!validateForm()) return
    setSavingAddress(true)
    setAddressesError(null)
    const res = await createAddress(form)
    setSavingAddress(false)
    if (res.error || !res.data) {
      setAddressesError(res.error?.message || 'Failed to save address')
      return
    }
    setAddresses((prev) => [res.data!, ...prev.map((a) => ({ ...a, isDefault: false }))])
    setSelectedAddressId(res.data.id)
    setShowAddForm(false)
    setForm(EMPTY_ADDRESS)
    setStep(2)
  }

  const useSelectedAddress = () => {
    if (!selectedAddress) return
    setStep(2)
  }

  const stepState = (n: 1 | 2 | 3) => {
    if (n === step) return 'is-current'
    if (n === 1 && addressSaved) return 'is-done'
    if (n === 2 && slot) return 'is-done'
    if (n === 3 && pendingOrder?.status === 'paid') return 'is-done'
    return ''
  }

  const orderLines = useMemo(
    () =>
      items.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
        line: lineTotal(item),
        image: resolveProductImage(item.image, { name: item.name, seed: item.id }),
      })),
    [items]
  )

  /* ── payment step: create the order, then start a Razorpay session ─── */
  const beginPayment = async () => {
    if (!selectedAddress || paymentMethod !== 'razorpay') return
    setPlacingOrder(true)
    setOrderError(null)
    setPaymentFailed(false)
    setPaymentFailedReason(null)

    let order = pendingOrder
    if (!order) {
      const res = await createOrder({
        addressId: selectedAddress.id,
        deliverySlot: chosenSlot ? `${chosenSlot.day} ${chosenSlot.window}` : undefined,
        slotId: slot ?? undefined,
        paymentMethod: 'razorpay',
      })
      if (res.error || !res.data) {
        setOrderError(res.error?.message || 'Could not place the order')
        setPlacingOrder(false)
        return
      }
      order = res.data
      setPendingOrder(order)
    }

    const session = await createRazorpayOrder(order.id)
    if (session.error || !session.data) {
      setOrderError(session.error?.message || 'Could not start Razorpay checkout')
      setPlacingOrder(false)
      return
    }
    setRazorpaySession(session.data)
    setPlacingOrder(false)
  }

  useEffect(() => {
    if (
      step === 3 &&
      selectedAddress &&
      slot &&
      paymentMethod === 'razorpay' &&
      !placingOrder &&
      !paymentFailed &&
      !orderError &&
      (!pendingOrder || !razorpaySession)
    ) {
      void beginPayment()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, selectedAddress, slot, paymentMethod, placingOrder, paymentFailed, orderError, pendingOrder, razorpaySession])

  /** Cash on Delivery: place the order now, pay the courier on arrival. */
  const placeCodOrder = async () => {
    if (!selectedAddress || placingOrder) return
    setPlacingOrder(true)
    setOrderError(null)

    // A Razorpay order may already exist if the buyer switched methods
    // after reaching this step; cancel it so only the COD order stands.
    if (pendingOrder && pendingOrder.paymentMethod !== 'cod') {
      await cancelRazorpayOrder(pendingOrder.id).catch(() => null)
      setPendingOrder(null)
      setRazorpaySession(null)
      setPaymentFailed(false)
      setPaymentFailedReason(null)
    }

    const res = await createOrder({
      addressId: selectedAddress.id,
      deliverySlot: chosenSlot ? `${chosenSlot.day} ${chosenSlot.window}` : undefined,
      slotId: slot ?? undefined,
      paymentMethod: 'cod',
    })
    if (res.error || !res.data) {
      setOrderError(res.error?.message || 'Could not place the order')
      setPlacingOrder(false)
      return
    }
    setPendingOrder(res.data)
    await fetchServerCart()
    navigate('/checkout/confirmation', { state: { orderId: res.data.id } })
  }

  const finishPayment = async (capturedOrder: Order) => {
    setPendingOrder(capturedOrder)
    await fetchServerCart()
    navigate('/checkout/confirmation', { state: { orderId: capturedOrder.id } })
  }

  /** Hands the gateway's reported payment to the API, which re-checks its signature. */
  const handleVerify = async (result: RazorpayHandlerResponse) => {
    if (!pendingOrder) return
    setCapturing(true)
    const res = await verifyRazorpayPayment(
      pendingOrder.id,
      result.razorpay_order_id,
      result.razorpay_payment_id,
      result.razorpay_signature
    )
    setCapturing(false)
    if (res.error || !res.data) {
      setPaymentFailed(true)
      setPaymentFailedReason(res.error?.message || 'Payment was declined.')
      return
    }
    await finishPayment(res.data)
  }

  /**
   * The Razorpay checkout script failed to load, or the modal errored before a
   * payment happened. Swap the live test order for a fabricated DEMO- one so
   * checkout stays exercisable — a real test order id can never be verified
   * without a buyer-completed payment.
   */
  const fallbackToDemo = async (reason: string) => {
    if (razorpaySession?.demo || !pendingOrder) return
    const session = await createRazorpayOrder(pendingOrder.id, true)
    if (session.error || !session.data) {
      await handlePaymentCancelled(reason)
      return
    }
    setRazorpaySession(session.data)
    setGatewayFallbackReason(reason)
  }

  /**
   * Opens Razorpay's hosted modal — the UPI / cards / netbanking / wallet /
   * pay-later menu. Amount and currency come from the server-created order, so
   * the buyer cannot alter what is charged.
   */
  const openRazorpayCheckout = async () => {
    if (!razorpaySession || razorpaySession.demo || !razorpaySession.keyId) return

    const ready = await loadRazorpayCheckout()
    if (!ready || !window.Razorpay) {
      await fallbackToDemo('The Razorpay checkout could not be loaded.')
      return
    }

    const checkout = new window.Razorpay({
      key: razorpaySession.keyId,
      amount: razorpaySession.amount,
      currency: razorpaySession.currency,
      name: 'Angaadi',
      description: `Order ${razorpaySession.orderNumber}`,
      order_id: razorpaySession.razorpayOrderId,
      prefill: {
        name: [user?.firstName, user?.lastName].filter(Boolean).join(' ') || undefined,
        email: user?.emailId,
        contact: selectedAddress?.phone,
      },
      notes: { orderNumber: razorpaySession.orderNumber },
      theme: { color: '#232f3e' }, // the sub-nav navy; Razorpay's widget can't read CSS vars
      handler: (response: RazorpayHandlerResponse) => {
        void handleVerify(response)
      },
      modal: {
        ondismiss: () => {
          void handlePaymentCancelled('Payment was cancelled before it completed.')
        },
      },
    })

    checkout.on('payment.failed', () => {
      void handlePaymentCancelled('The payment attempt was declined.')
    })

    checkout.open()
  }

  /** Demo mode has no gateway to talk to; the API accepts DEMO- ids unsigned. */
  const handleDemoOutcome = async (succeeded: boolean) => {
    if (!razorpaySession) return
    if (!succeeded) {
      await handlePaymentCancelled('Simulated payment decline.')
      return
    }
    await handleVerify({
      razorpay_order_id: razorpaySession.razorpayOrderId,
      razorpay_payment_id: `DEMO-PAY-${razorpaySession.orderNumber}`,
      razorpay_signature: '',
    })
  }

  const handlePaymentCancelled = async (reason: string) => {
    if (pendingOrder) {
      await cancelRazorpayOrder(pendingOrder.id).catch(() => null)
    }
    setPaymentFailed(true)
    setPaymentFailedReason(reason)
  }

  const retryPayment = () => {
    setPaymentFailed(false)
    setPaymentFailedReason(null)
    setRazorpaySession(null)
    setGatewayFallbackReason(null)
    setAttempt((n) => n + 1)
    void beginPayment()
  }

  return {
    items,
    totalItems,
    user,
    isAuthenticated,
    step,
    setStep,
    addresses,
    addressesLoading,
    addressesError,
    selectedAddressId,
    setSelectedAddressId,
    showAddForm,
    setShowAddForm,
    form,
    setForm,
    formErrors,
    savingAddress,
    slot,
    setSlot,
    paymentMethod,
    setPaymentMethod,
    pendingOrder,
    razorpaySession,
    gatewayFallbackReason,
    placingOrder,
    orderError,
    paymentFailed,
    paymentFailedReason,
    capturing,
    attempt,
    chosenSlot,
    pricing,
    subtotal,
    savings,
    deliveryFee,
    tax,
    total,
    selectedAddress,
    addressSaved,
    saveNewAddress,
    useSelectedAddress,
    stepState,
    orderLines,
    placeCodOrder,
    openRazorpayCheckout,
    handleDemoOutcome,
    retryPayment,
  }
}
