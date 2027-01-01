// Unit tests for the shared pricing rules (src/lib/pricing.ts). The API
// implements the identical spec, so these cases pin the contract both
// sides must agree on: GST-inclusive prices, the ₹499 free-delivery
// threshold, slot fees, and half-up rounding to paise.
import assert from 'node:assert/strict'
import test, { describe } from 'node:test'
import {
  calculateSummary,
  formatMoney,
  lineTotal,
  lineYouSave,
  round2,
  slotFeeFor,
  SLOT_FEES,
} from '../../src/lib/pricing.ts'

describe('round2', () => {
  test('rounds half-up to paise', () => {
    assert.equal(round2(1.005), 1.01)
    assert.equal(round2(2.675), 2.68)
    assert.equal(round2(1.004), 1)
    assert.equal(round2(499), 499)
    assert.equal(round2(0.125), 0.13)
  })
})

describe('calculateSummary', () => {
  test('empty cart is all zeros, even with a slot', () => {
    const s = calculateSummary([], 'priority')
    assert.deepEqual(s, {
      subtotal: 0,
      youSave: 0,
      mrpTotal: 0,
      deliveryBase: 0,
      slotFee: 0,
      deliveryFee: 0,
      taxIncluded: 0,
      total: 0,
      amountToFreeDelivery: 0,
      isFreeDelivery: false,
      itemCount: 0,
    })
  })

  test('below ₹499 pays the ₹49 base delivery fee', () => {
    const s = calculateSummary([{ price: 100, qty: 2 }])
    assert.equal(s.subtotal, 200)
    assert.equal(s.deliveryBase, 49)
    assert.equal(s.deliveryFee, 49)
    assert.equal(s.total, 249)
    assert.equal(s.amountToFreeDelivery, 299)
    assert.equal(s.isFreeDelivery, false)
  })

  test('subtotal at the ₹499 threshold gets free base delivery', () => {
    const s = calculateSummary([{ price: 499, qty: 1 }])
    assert.equal(s.deliveryBase, 0)
    assert.equal(s.deliveryFee, 0)
    assert.equal(s.total, 499)
    assert.equal(s.amountToFreeDelivery, 0)
    assert.equal(s.isFreeDelivery, true)
  })

  test('just below the threshold still pays, with the gap reported', () => {
    const s = calculateSummary([{ price: 498.5, qty: 1 }])
    assert.equal(s.deliveryBase, 49)
    assert.equal(s.amountToFreeDelivery, 0.5)
    assert.equal(s.total, 547.5)
  })

  test('all-free-delivery items waive the base fee below the threshold', () => {
    const s = calculateSummary([
      { price: 100, qty: 1, freeDelivery: true },
      { price: 50, qty: 1, freeDelivery: true },
    ])
    assert.equal(s.deliveryBase, 0)
    assert.equal(s.total, 150)
    assert.equal(s.amountToFreeDelivery, 0)
  })

  test('one non-free item brings the base fee back', () => {
    const s = calculateSummary([
      { price: 100, qty: 1, freeDelivery: true },
      { price: 50, qty: 1 },
    ])
    assert.equal(s.deliveryBase, 49)
    assert.equal(s.total, 199)
  })

  test('slot fees stack on the base fee', () => {
    assert.deepEqual(SLOT_FEES, { standard: 0, evening: 40, priority: 120 })
    assert.equal(slotFeeFor('evening'), 40)
    assert.equal(slotFeeFor(undefined), 0)
    assert.equal(slotFeeFor('unknown-slot'), 0)

    const evening = calculateSummary([{ price: 100, qty: 1 }], 'evening')
    assert.equal(evening.deliveryFee, 89)
    assert.equal(evening.total, 189)

    const priorityFreeBase = calculateSummary([{ price: 600, qty: 1 }], 'priority')
    assert.equal(priorityFreeBase.deliveryBase, 0)
    assert.equal(priorityFreeBase.slotFee, 120)
    assert.equal(priorityFreeBase.deliveryFee, 120)
    assert.equal(priorityFreeBase.total, 720)
  })

  test('GST is included in the price, never added on top', () => {
    const s = calculateSummary([{ price: 1180, qty: 1 }])
    assert.equal(s.taxIncluded, 180)
    assert.equal(s.total, 1180)

    const small = calculateSummary([{ price: 100, qty: 1 }])
    assert.equal(small.taxIncluded, 15.25)
    assert.equal(small.total, 149) // subtotal + delivery only
  })

  test('youSave and mrpTotal come from oldPrice, floored at zero', () => {
    const s = calculateSummary([
      { price: 800, oldPrice: 1000, qty: 2 },
      { price: 300, oldPrice: 250, qty: 1 },
      { price: 100, qty: 1 },
    ])
    assert.equal(s.subtotal, 2000)
    assert.equal(s.youSave, 400)
    assert.equal(s.mrpTotal, 2400)
    assert.equal(s.itemCount, 4)
  })

  test('line totals round half-up per line before summing', () => {
    assert.equal(lineTotal({ price: 33.335, qty: 3 }), 100.01)
    assert.equal(lineYouSave({ price: 10, oldPrice: 12.345, qty: 2 }), 4.69)
    const s = calculateSummary([{ price: 33.335, qty: 3 }])
    assert.equal(s.subtotal, 100.01)
  })
})

describe('formatMoney', () => {
  test('whole rupees show no paise, paise show two places', () => {
    assert.equal(formatMoney(499), '₹499')
    assert.equal(formatMoney(499.5), '₹499.50')
    assert.equal(formatMoney(123456), '₹1,23,456')
  })
})
