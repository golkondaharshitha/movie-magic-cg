import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { AlertTriangle, Clock3, XCircle } from 'lucide-react'
import { PaymentForm } from '@/components/payment-form'
import { HoldTimer } from '@/components/hold-timer'
import { PaymentStatusBadge } from '@/components/payment-status-badge'
import { getMyBookingCodes, isValidCode } from '@/lib/booking-cookie'
import { describeBooking } from '@/lib/booking-view'
import { HOLD_MINUTES, isPersistent, store } from '@/lib/store'
import { formatINR } from '@/lib/time'

export const dynamic = 'force-dynamic'

export default async function CheckoutPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  if (!isValidCode(code) || !(await getMyBookingCodes()).includes(code)) notFound()
  const raw = await store.get(code)
  if (!raw) notFound()
  if (raw.status === 'paid') redirect(`/ticket/${code}`)
  const b = describeBooking(raw)
  const expiresAt = new Date(Date.parse(b.createdAt) + HOLD_MINUTES * 60_000).toISOString()

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:px-6 lg:grid-cols-[1fr_380px]">
      <section aria-labelledby="pay-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 id="pay-title" className="font-heading text-2xl font-bold md:text-3xl">
            Payment
          </h1>
          <PaymentStatusBadge status={b.status} />
        </div>

        {b.status === 'expired' ? (
          <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-destructive/50 bg-destructive/10 p-5">
            <p className="flex items-center gap-2 font-semibold text-destructive">
              <XCircle className="size-5" aria-hidden="true" /> Seat hold expired
            </p>
            <p className="text-sm">
              Your seats were released because payment was not completed within {HOLD_MINUTES} minutes. No amount was charged.
            </p>
            <Link href={`/movie/${b.movieId}#book`} className="w-fit rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              Book again
            </Link>
          </div>
        ) : (
          <>
            {b.status === 'failed' ? (
              <div role="alert" className="flex flex-col gap-1 rounded-2xl border border-destructive/50 bg-destructive/10 p-4">
                <p className="flex items-center gap-2 font-semibold text-destructive">
                  <AlertTriangle className="size-5" aria-hidden="true" /> Payment failed
                </p>
                <p className="text-sm">
                  {b.failureReason} ({b.paymentMethod}). No amount was charged. Your seats are still held — you can retry below.
                </p>
              </div>
            ) : null}
            <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm">
              <Clock3 className="size-4 text-primary" aria-hidden="true" />
              Seats held for <HoldTimer expiresAt={expiresAt} />
            </div>
            <PaymentForm code={b.code} total={b.total} />
          </>
        )}
      </section>

      <aside aria-label="Order summary" className="flex flex-col gap-4 self-start rounded-2xl border border-border bg-card p-5">
        <div className="flex gap-4">
          {b.poster ? <img src={b.poster} alt={`${b.movieTitle} poster`} className="w-20 rounded-md ring-1 ring-border" /> : null}
          <div className="flex flex-col gap-1 text-sm">
            <p className="font-heading text-lg font-bold leading-tight">{b.movieTitle}</p>
            <p className="text-muted-foreground">
              {b.language} · {b.cert}
            </p>
            <p>{b.theatreName}, {b.cityName}</p>
            <p>
              {b.dateLabel} · {b.timeLabel}
            </p>
          </div>
        </div>
        <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
          <Row label={`Tickets (${b.seats.length})`} value={formatINR(b.subtotal)} />
          <p className="-mt-1 font-mono text-xs text-primary">{b.seats.join(', ')}</p>
          <Row label="Convenience fee" value={formatINR(b.convenience)} muted />
          <Row label="GST" value={formatINR(b.gst)} muted />
          <div className="mt-1 flex justify-between border-t border-border pt-3 font-heading text-lg font-bold">
            <dt>Amount payable</dt>
            <dd className="text-primary">{formatINR(b.total)}</dd>
          </div>
        </dl>
        <p className="font-mono text-xs text-muted-foreground">Booking ref {b.code}</p>
        {!isPersistent ? (
          <p className="rounded-lg bg-secondary p-3 text-xs text-muted-foreground">
            Preview mode: bookings are stored in server memory. Connect a Neon database to keep them permanently.
          </p>
        ) : null}
      </aside>
    </main>
  )
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={muted ? 'flex justify-between text-muted-foreground' : 'flex justify-between'}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
