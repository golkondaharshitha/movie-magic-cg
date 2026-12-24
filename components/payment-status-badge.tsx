export function PaymentStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'border-primary/50 text-primary',
    failed: 'border-destructive/60 text-destructive',
    expired: 'border-border text-muted-foreground',
    paid: 'border-success/60 text-success',
  }
  const labels: Record<string, string> = {
    pending: 'Awaiting payment',
    failed: 'Payment failed',
    expired: 'Expired',
    paid: 'Paid · Confirmed',
  }
  return (
    <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${styles[status] ?? ''}`}>
      <span className="sr-only">Payment status: </span>
      {labels[status] ?? status}
    </span>
  )
}
