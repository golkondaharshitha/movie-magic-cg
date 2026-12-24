import type { BookingView } from '@/lib/booking-view'
import { formatINR } from '@/lib/time'

export function DigitalTicket({ booking: b, qr }: { booking: BookingView; qr: string }) {
  const paidAt = b.paidAt
    ? new Date(b.paidAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
    : ''
  return (
    <article
      aria-label={`E-ticket ${b.code}`}
      className="ticket-notch overflow-hidden rounded-3xl bg-card shadow-2xl ring-1 ring-border [--notch-y:58%] md:[--notch-y:50%]"
    >
      <div className="flex flex-col md:flex-row">
        <div className="flex flex-1 gap-4 p-5 md:p-6">
          {b.poster ? <img src={b.poster} alt={`${b.movieTitle} poster`} className="w-24 self-start rounded-lg ring-1 ring-border md:w-28" /> : null}
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Admit {b.seats.length}</p>
              <h2 className="text-balance font-heading text-2xl font-extrabold leading-tight">{b.movieTitle}</h2>
              <p className="text-sm text-muted-foreground">
                {b.language} · {b.cert}
                {b.runtime ? ` · ${b.runtime}` : ''}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Item label="Date" value={b.dateLabel} />
              <Item label="Show time" value={b.timeLabel} />
              <Item label="Theatre" value={`${b.theatreName}, ${b.cityName}`} wide />
              <Item label="Seats" value={b.seats.join(', ')} mono />
              <Item label="Amount paid" value={formatINR(b.total)} />
            </dl>
          </div>
        </div>
        <div className="mx-6 border-t-2 border-dashed border-border md:mx-0 md:my-6 md:border-l-2 md:border-t-0" aria-hidden="true" />
        <div className="flex flex-col items-center justify-center gap-3 p-5 md:w-64 md:p-6">
          <img src={qr} alt={`QR code for booking ${b.code}`} className="w-44 rounded-xl" />
          <div className="text-center">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Booking ID</p>
            <p className="font-mono text-lg font-bold tracking-wider text-primary">{b.code}</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-1 border-t border-border bg-secondary/60 px-5 py-3 text-xs text-muted-foreground md:flex-row md:justify-between md:px-6">
        <span>
          <span className="font-semibold text-success">PAID</span> · {b.paymentMethod} · Ref {b.paymentRef}
        </span>
        <span>
          Booked by {b.customerName} · {paidAt}
        </span>
      </div>
    </article>
  )
}

function Item({ label, value, wide, mono }: { label: string; value: string; wide?: boolean; mono?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : undefined}>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className={mono ? 'font-mono font-bold text-primary' : 'font-semibold'}>{value}</dd>
    </div>
  )
}
