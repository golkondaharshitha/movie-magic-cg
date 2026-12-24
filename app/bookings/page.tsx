import type { Metadata } from 'next'
import Link from 'next/link'
import { Ticket } from 'lucide-react'
import { PaymentStatusBadge } from '@/components/payment-status-badge'
import { getMyBookingCodes } from '@/lib/booking-cookie'
import { describeBooking } from '@/lib/booking-view'
import { store } from '@/lib/store'
import { formatINR } from '@/lib/time'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'My Bookings — Movie Magic' }

export default async function BookingsPage() {
  const bookings = (await store.list(await getMyBookingCodes())).map(describeBooking)
  const confirmed = bookings.filter((b) => b.status === 'paid')
  const other = bookings.filter((b) => b.status !== 'paid')

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 md:px-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground">Confirmed tickets booked from this device.</p>
      </div>
      {bookings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border p-12 text-center">
          <Ticket className="size-10 text-muted-foreground" aria-hidden="true" />
          <p className="font-semibold">No bookings yet</p>
          <Link href="/" className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
            Browse movies
          </Link>
        </div>
      ) : null}
      {confirmed.length > 0 ? <BookingList title="Confirmed" bookings={confirmed} /> : null}
      {other.length > 0 ? <BookingList title="Incomplete payments" bookings={other} /> : null}
    </main>
  )
}

function BookingList({ title, bookings }: { title: string; bookings: ReturnType<typeof describeBooking>[] }) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <ul className="flex flex-col gap-3">
        {bookings.map((b) => (
          <li key={b.code}>
            <Link
              href={b.status === 'paid' ? `/ticket/${b.code}` : `/checkout/${b.code}`}
              className="flex gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/60"
            >
              {b.poster ? <img src={b.poster} alt="" className="w-16 self-start rounded-md ring-1 ring-border" /> : null}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-heading text-lg font-bold">{b.movieTitle}</p>
                  <PaymentStatusBadge status={b.status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {b.theatreName}, {b.cityName}
                </p>
                <p className="text-sm">
                  {b.dateLabel} · {b.timeLabel} · Seats <span className="font-mono text-primary">{b.seats.join(', ')}</span>
                </p>
                <p className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-mono text-muted-foreground">{b.code}</span>
                  <span className="font-semibold">{formatINR(b.total)}</span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
