import { Link } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { EmptyState } from '../components/States'
import { CheckIcon } from '../components/icons'
import { formatINR } from '../utils/currency'
import { formatMoney } from '../lib/pricing'
import { currentTheme } from '../data/catalog'
import { useCheckout, SLOTS } from '../hooks/useCheckout'

export default function CheckoutPage() {
  const {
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
  } = useCheckout()


  if (!isAuthenticated) {
    return (
      <main className="app-main">
        <div className="checkout-bar">
          <span className="brand">angaadi</span>
          <span style={{ color: 'var(--color-neutral-700)' }}>Secure checkout</span>
        </div>
        <div style={{ padding: '24px 0 40px' }}>
          <EmptyState
            title="Sign in to check out."
            body="Your saved addresses and orders live on your account, so checkout needs you signed in first."
            actions={[
              { label: 'Sign in', variant: 'primary', href: '/login' },
              { label: 'Back to cart', href: '/cart' },
            ]}
          />
        </div>
        <Footer />
      </main>
    )
  }

  if (items.length === 0) {
    return (
      <main className="app-main">
        <div className="checkout-bar">
          <span className="brand">angaadi</span>
          <span style={{ color: 'var(--color-neutral-700)' }}>Secure checkout</span>
        </div>
        <div style={{ padding: '24px 0 40px' }}>
          <EmptyState
            title="There is nothing to check out."
            body="Your cart is empty, so there is no order to place yet."
            actions={[
              { label: 'Browse products', variant: 'primary', href: '/products?category=all' },
              { label: 'Open your wishlist', href: '/wishlist' },
            ]}
          />
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="app-main" id="checkout-page" data-testid="checkout-page">
      <div className="checkout-bar">
        <Link to="/" className="brand" style={{ color: 'var(--color-navy)' }}>
          angaadi
        </Link>
        <span style={{ color: 'var(--color-neutral-700)' }}>
          Secure checkout · nothing is charged until you confirm
        </span>
      </div>

      <div className="steps">
        <button
          type="button"
          className={`step ${stepState(1)}`}
          onClick={() => setStep(1)}
          data-testid="checkout-step-1"
        >
          <span className="step-num">{addressSaved && step !== 1 ? <CheckIcon size={16} /> : '1'}</span>
          <span>
            <span className="step-title">{currentTheme() === 'liquid-glass' ? 'Address' : '1 · Delivery address'}</span>
            <span className="step-note" style={{ display: 'block' }}>
              {addressSaved ? `${selectedAddress!.fullName}, ${selectedAddress!.pincode} ${selectedAddress!.city}` : 'Where it goes'}
            </span>
          </span>
        </button>

        <button
          type="button"
          className={`step ${stepState(2)}`}
          disabled={!addressSaved}
          onClick={() => addressSaved && setStep(2)}
          data-testid="checkout-step-2"
        >
          <span className="step-num">{slot && step !== 2 ? <CheckIcon size={16} /> : '2'}</span>
          <span>
            <span className="step-title">{currentTheme() === 'liquid-glass' ? 'Delivery' : '2 · Delivery slot'}</span>
            <span className="step-note" style={{ display: 'block' }}>
              {chosenSlot ? `${chosenSlot.day} ${chosenSlot.window}` : 'Choose a window'}
            </span>
          </span>
        </button>

        <button
          type="button"
          className={`step ${stepState(3)}`}
          disabled={!slot}
          onClick={() => slot && setStep(3)}
          data-testid="checkout-step-3"
        >
          <span className="step-num">3</span>
          <span>
            <span className="step-title">{currentTheme() === 'liquid-glass' ? 'Payment' : '3 · Payment'}</span>
            <span className="step-note" style={{ display: 'block' }}>
              {pendingOrder?.status === 'paid'
                ? 'Paid'
                : paymentMethod === 'cod'
                  ? 'Cash on Delivery'
                  : 'Razorpay test'}
            </span>
          </span>
        </button>
      </div>

      <div className="checkout-layout">
        <div className="checkout-panels">
          {/* ── 1 · address ───────────────────────────────────────────── */}
          <section className="checkout-section" aria-labelledby="checkout-address-title">
            <div className="checkout-section-head">
              <h2 id="checkout-address-title">1 · Delivery address</h2>
              {addressSaved && step !== 1 ? (
                <button type="button" className="linkish" onClick={() => setStep(1)}>
                  Change
                </button>
              ) : null}
            </div>

            {step === 1 ? (
              addressesLoading ? (
                <p className="checkout-hint">Loading your saved addresses…</p>
              ) : (
                <>
                  {addressesError ? (
                    <div className="state-block state-error" style={{ marginBottom: 16, padding: 14 }}>
                      <p style={{ margin: 0, fontSize: 13 }}>{addressesError}</p>
                    </div>
                  ) : null}

                  {!showAddForm && addresses.length > 0 ? (
                    <>
                      <div className="radio-stack" style={{ marginBottom: 16 }}>
                        {addresses.map((a) => (
                          <label
                            key={a.id}
                            className={`radio-row${selectedAddressId === a.id ? ' is-selected' : ''}`}
                            data-testid={`checkout-address-${a.id}`}
                          >
                            <input
                              type="radio"
                              name="delivery-address"
                              checked={selectedAddressId === a.id}
                              onChange={() => setSelectedAddressId(a.id)}
                            />
                            <span>
                              <span className="t" style={{ display: 'block' }}>
                                {a.fullName} · {a.phone} {a.isDefault ? '· Default' : ''}
                              </span>
                              <span className="d">
                                {a.line1}
                                {a.line2 ? `, ${a.line2}` : ''}, {a.city} {a.pincode}, {a.state}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '11px 18px' }}
                          onClick={useSelectedAddress}
                          disabled={!selectedAddressId}
                          data-testid="checkout-address-save"
                        >
                          Deliver here
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '11px 18px' }}
                          onClick={() => setShowAddForm(true)}
                        >
                          + Add a new address
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="checkout-hint">Saved securely to your account.</p>
                      <div className="field-grid">
                        <div className="field">
                          <label className="field-label" htmlFor="checkout-name">Full name</label>
                          <input
                            className={`input${formErrors.fullName ? ' has-error' : ''}`}
                            id="checkout-name"
                            data-testid="checkout-name"
                            value={form.fullName}
                            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                          />
                          {formErrors.fullName ? <div className="field-error">{formErrors.fullName}</div> : null}
                        </div>

                        <div className="field">
                          <label className="field-label" htmlFor="checkout-phone">Phone</label>
                          <input
                            className={`input${formErrors.phone ? ' has-error' : ''}`}
                            id="checkout-phone"
                            data-testid="checkout-phone"
                            inputMode="tel"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          />
                          {formErrors.phone ? <div className="field-error">{formErrors.phone}</div> : null}
                        </div>

                        <div className="field span-2">
                          <label className="field-label" htmlFor="checkout-line1">Flat and street</label>
                          <input
                            className={`input${formErrors.line1 ? ' has-error' : ''}`}
                            id="checkout-line1"
                            data-testid="checkout-line1"
                            value={form.line1}
                            onChange={(e) => setForm({ ...form, line1: e.target.value })}
                          />
                          {formErrors.line1 ? <div className="field-error">{formErrors.line1}</div> : null}
                        </div>

                        <div className="field span-2">
                          <label className="field-label" htmlFor="checkout-line2">Area or landmark</label>
                          <input
                            className="input"
                            id="checkout-line2"
                            data-testid="checkout-line2"
                            value={form.line2 ?? ''}
                            onChange={(e) => setForm({ ...form, line2: e.target.value })}
                          />
                        </div>

                        <div className="field">
                          <label className="field-label" htmlFor="checkout-city">City</label>
                          <input
                            className={`input${formErrors.city ? ' has-error' : ''}`}
                            id="checkout-city"
                            data-testid="checkout-city"
                            value={form.city}
                            onChange={(e) => setForm({ ...form, city: e.target.value })}
                          />
                          {formErrors.city ? <div className="field-error">{formErrors.city}</div> : null}
                        </div>

                        <div className="field">
                          <label className="field-label" htmlFor="checkout-state">State</label>
                          <input
                            className={`input${formErrors.state ? ' has-error' : ''}`}
                            id="checkout-state"
                            data-testid="checkout-state"
                            value={form.state}
                            onChange={(e) => setForm({ ...form, state: e.target.value })}
                          />
                          {formErrors.state ? <div className="field-error">{formErrors.state}</div> : null}
                        </div>

                        <div className="field">
                          <label className="field-label" htmlFor="checkout-pincode">Pin code</label>
                          <input
                            className={`input${formErrors.pincode ? ' has-error' : ''}`}
                            id="checkout-pincode"
                            data-testid="checkout-pincode"
                            inputMode="numeric"
                            value={form.pincode}
                            onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                          />
                          {formErrors.pincode ? <div className="field-error">{formErrors.pincode}</div> : null}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '11px 18px' }}
                          onClick={saveNewAddress}
                          disabled={savingAddress}
                          data-testid="checkout-address-save"
                        >
                          {savingAddress ? 'Saving…' : 'Use this address'}
                        </button>
                        {addresses.length > 0 ? (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '11px 18px' }}
                            onClick={() => setShowAddForm(false)}
                          >
                            Use a saved address
                          </button>
                        ) : null}
                      </div>
                    </>
                  )}
                </>
              )
            ) : (
              <div style={{ fontSize: 14, marginTop: 10, lineHeight: 1.6, color: 'var(--color-neutral-800)' }}>
                {selectedAddress?.fullName} · {selectedAddress?.phone}
                <br />
                {selectedAddress?.line1}
                {selectedAddress?.line2 ? `, ${selectedAddress.line2}` : ''}
                <br />
                {selectedAddress?.city} {selectedAddress?.pincode}, {selectedAddress?.state}
              </div>
            )}
          </section>

          {/* ── 2 · slot ──────────────────────────────────────────────── */}
          <section
            className={`checkout-section${addressSaved ? '' : ' is-locked'}`}
            aria-labelledby="checkout-slot-title"
          >
            <h2 id="checkout-slot-title">2 · Delivery slot</h2>
            <p className="checkout-hint">
              {addressSaved
                ? 'Every item ships together from the Chennai warehouse.'
                : 'Unlocks once an address is saved.'}
            </p>

            <div className="radio-stack">
              {SLOTS.map((s) => (
                <label
                  key={s.id}
                  className={`radio-row${slot === s.id ? ' is-selected' : ''}`}
                  data-testid={`checkout-slot-${s.id}`}
                >
                  <input
                    type="radio"
                    name="delivery-slot"
                    value={s.id}
                    checked={slot === s.id}
                    disabled={!addressSaved}
                    onChange={() => {
                      setSlot(s.id)
                      setStep(3)
                    }}
                  />
                  <span>
                    <span className="t" style={{ display: 'block' }}>
                      {s.day} · {s.window}
                    </span>
                    <span className="d">{s.note}</span>
                  </span>
                  <span className="fee">{s.fee === 0 ? 'Free' : formatINR(s.fee)}</span>
                </label>
              ))}
            </div>
          </section>

          {/* ── 3 · Razorpay payment ──────────────────────────────────── */}
          <section
            className={`checkout-section${slot ? '' : ' is-locked'}`}
            aria-labelledby="checkout-payment-title"
            id="checkout-payment-section"
            data-testid="checkout-payment-section"
          >
            <h2 id="checkout-payment-title">3 · Payment</h2>
            <p className="checkout-hint">
              {slot
                ? paymentMethod === 'cod'
                  ? 'Pay in cash when your order arrives.'
                  : 'Complete payment with Razorpay test mode — UPI, netbanking, cards.'
                : 'Choose how you want to pay; this step unlocks once a slot is chosen.'}
            </p>

            <div className="radio-stack" style={{ marginBottom: 16 }}>
              <label
                className={`radio-row${paymentMethod === 'razorpay' ? ' is-selected' : ''}`}
                data-testid="checkout-payment-razorpay"
              >
                <input
                  type="radio"
                  name="payment-method"
                  value="razorpay"
                  checked={paymentMethod === 'razorpay'}
                  disabled={placingOrder || pendingOrder?.status === 'paid'}
                  onChange={() => setPaymentMethod('razorpay')}
                />
                <span>
                  <span className="t" style={{ display: 'block' }}>Razorpay</span>
                  <span className="d">UPI, cards, netbanking, wallets</span>
                </span>
              </label>
              <label
                className={`radio-row${paymentMethod === 'cod' ? ' is-selected' : ''}`}
                data-testid="checkout-payment-cod"
              >
                <input
                  type="radio"
                  name="payment-method"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  disabled={placingOrder || pendingOrder?.status === 'paid'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span>
                  <span className="t" style={{ display: 'block' }}>Cash on Delivery</span>
                  <span className="d">Pay in cash when your order arrives</span>
                </span>
              </label>
            </div>

            {slot ? (
              <>
                {orderError ? (
                  <div className="state-block state-error" style={{ marginBottom: 16, padding: 14 }}>
                    <div className="state-label">
                      {paymentMethod === 'cod' ? 'Could not place order' : 'Payment setup failed'}
                    </div>
                    <p style={{ margin: '0 0 10px', fontSize: 13 }}>{orderError}</p>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={paymentMethod === 'cod' ? () => void placeCodOrder() : retryPayment}
                    >
                      Try again
                    </button>
                  </div>
                ) : null}

                {placingOrder && !orderError ? (
                  <p className="checkout-hint">
                    {paymentMethod === 'cod' ? 'Placing your order…' : 'Preparing your order…'}
                  </p>
                ) : null}

                {pendingOrder?.status === 'paid' ? (
                  <div className="state-block" style={{ padding: 14 }}>
                    <div className="state-label">Payment received</div>
                    <p style={{ margin: 0, fontSize: 13 }}>
                      Order {pendingOrder.orderNumber} is paid. Redirecting to your confirmation…
                    </p>
                  </div>
                ) : null}

                {paymentMethod === 'razorpay' && paymentFailed && pendingOrder?.status !== 'paid' ? (
                  <div className="state-block state-error" style={{ marginBottom: 16, padding: 14 }}>
                    <div className="state-label">Payment not completed</div>
                    <p style={{ margin: '0 0 10px', fontSize: 13 }}>
                      {paymentFailedReason || 'The payment was cancelled or declined.'}
                    </p>
                    <button type="button" className="btn btn-primary" onClick={retryPayment} disabled={placingOrder}>
                      Try payment again
                    </button>
                  </div>
                ) : null}

                {paymentMethod === 'razorpay' && !placingOrder && !orderError && !paymentFailed && pendingOrder?.status !== 'paid' && razorpaySession ? (
                  razorpaySession.demo ? (
                    <div className="state-block" style={{ padding: 14 }} data-testid="razorpay-demo-panel">
                      <div className="state-label">Razorpay test mode · demo</div>
                      {gatewayFallbackReason ? (
                        <p style={{ margin: '0 0 14px', fontSize: 13 }}>
                          {gatewayFallbackReason} Falling back to demo mode, which simulates the two outcomes a real
                          Razorpay test payment can produce.
                        </p>
                      ) : (
                        <p style={{ margin: '0 0 14px', fontSize: 13 }}>
                          No Razorpay keys are configured on the API yet, so this simulates the two outcomes a real test
                          payment can produce. Set <code>RAZORPAY_KEY_ID</code> / <code>RAZORPAY_KEY_SECRET</code> on the
                          API to get the real UPI / netbanking / cards checkout here instead.
                        </p>
                      )}
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          data-testid="razorpay-demo-success"
                          disabled={capturing}
                          onClick={() => void handleDemoOutcome(true)}
                        >
                          {capturing ? 'Processing…' : 'Simulate successful payment'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          data-testid="razorpay-demo-fail"
                          disabled={capturing}
                          onClick={() => void handleDemoOutcome(false)}
                        >
                          Simulate failed payment
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div key={attempt}>
                      <button
                        type="button"
                        className="btn btn-primary btn-block"
                        data-testid="razorpay-pay"
                        disabled={capturing}
                        onClick={() => void openRazorpayCheckout()}
                      >
                        {capturing ? 'Verifying payment…' : `Pay ${formatMoney(total)}`}
                      </button>
                      <p style={{ margin: '10px 0 0', fontSize: 13, color: 'var(--color-neutral-700)' }}>
                        Opens Razorpay test checkout — UPI, cards, netbanking, wallets and pay-later.
                      </p>
                    </div>
                  )
                ) : null}

                {paymentMethod === 'cod' && pendingOrder?.status !== 'paid' ? (
                  <div>
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      data-testid="checkout-place-order"
                      disabled={placingOrder}
                      onClick={() => void placeCodOrder()}
                    >
                      {placingOrder ? 'Placing order…' : 'Place order'}
                    </button>
                    <p style={{ margin: '10px 0 0', fontSize: 13, color: 'var(--color-neutral-700)' }}>
                      Keep {formatMoney(total)} ready — you pay in cash when the order is delivered.
                    </p>
                  </div>
                ) : null}

                <div className="state-block" style={{ marginTop: 20 }}>
                  <h2 style={{ fontSize: 18 }}>Review</h2>
                  <table className="table">
                    <tbody>
                      <tr>
                        <td style={{ width: '40%', color: 'var(--color-neutral-700)' }}>Delivering to</td>
                        <td>
                          {selectedAddress?.line1}, {selectedAddress?.city} {selectedAddress?.pincode}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ color: 'var(--color-neutral-700)' }}>Arriving</td>
                        <td>
                          <strong>
                            {chosenSlot?.day}, {chosenSlot?.window}
                          </strong>
                        </td>
                      </tr>
                      <tr>
                        <td style={{ color: 'var(--color-neutral-700)' }}>Paying by</td>
                        <td>{paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}</td>
                      </tr>
                      <tr>
                        <td style={{ color: 'var(--color-neutral-700)' }}>
                          {paymentMethod === 'cod' ? 'To pay on delivery' : 'To pay'}
                        </td>
                        <td className="num">{formatMoney(pendingOrder ? Number(pendingOrder.total) : total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            ) : null}
          </section>
        </div>

        <aside className="summary-aside" aria-label="Order summary">
          <div className="summary-sticky">
            <h2>Order summary</h2>

            <div className="summary-items">
              {orderLines.map((line) => (
                <div className="summary-item" key={line.id}>
                  <span className="grayscale summary-item-thumb">
                    <img src={line.image} alt="" loading="lazy" />
                  </span>
                  <span className="n">
                    {line.name}
                    <span className="q" style={{ display: 'block' }}>Qty {line.qty}</span>
                  </span>
                  <span className="p">{formatMoney(line.line)}</span>
                </div>
              ))}
            </div>

            <div className="summary-lines" style={{ paddingTop: 14 }}>
              <div className="summary-row" data-testid="checkout-summary-mrp">
                <span className="k">MRP total</span>
                <span>{formatMoney(pricing.mrpTotal)}</span>
              </div>
              {savings > 0 ? (
                <div className="summary-row is-saving" data-testid="checkout-summary-discount">
                  <span>Discount (you save)</span>
                  <span>−{formatMoney(savings)}</span>
                </div>
              ) : null}
              <div className="summary-row" data-testid="checkout-summary-subtotal">
                <span className="k">Subtotal ({totalItems})</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="summary-row" data-testid="checkout-summary-delivery">
                <span className="k">
                  Delivery
                  {pricing.slotFee > 0 ? (
                    <span className="summary-hint">
                      Includes {formatMoney(pricing.slotFee)} slot fee
                    </span>
                  ) : pricing.amountToFreeDelivery > 0 ? (
                    <span className="summary-hint" data-testid="checkout-summary-free-delivery-hint">
                      Add {formatMoney(pricing.amountToFreeDelivery)} more for free delivery
                    </span>
                  ) : null}
                </span>
                <span>{deliveryFee === 0 ? 'Free' : formatMoney(deliveryFee)}</span>
              </div>
              <div className="summary-row" data-testid="checkout-summary-gst">
                <span className="k">GST (included)</span>
                <span style={{ color: 'var(--color-neutral-700)' }} data-testid="checkout-summary-tax-included">
                  {formatMoney(tax)}
                </span>
              </div>
            </div>

            <div className="summary-total" data-testid="checkout-summary-total">
              <span className="k">{paymentMethod === 'cod' ? 'To pay on delivery' : 'To pay'}</span>
              <span className="v">{formatMoney(pendingOrder ? Number(pendingOrder.total) : total)}</span>
            </div>

            <div className="summary-note">
              {user?.emailId
                ? `Confirmation will go to ${user.emailId}.`
                : 'Sign in before checkout to get an emailed confirmation.'}{' '}
              You can still change the slot on the review step.
            </div>
          </div>
        </aside>
      </div>

      <Footer />
    </main>
  )
}
