/** Label and tag style for an order's status. */
export function statusTag(status: string): { label: string; className: string } {
  switch (status) {
    case 'paid':
      return { label: 'Paid', className: 'tag tag-neutral' }
    case 'payment_failed':
      return { label: 'Payment failed', className: 'tag tag-accent' }
    case 'pending_payment':
      return { label: 'Payment pending', className: 'tag tag-outline' }
    default:
      return { label: status, className: 'tag tag-neutral' }
  }
}
