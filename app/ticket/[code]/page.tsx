import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import QRCode from 'qrcode'
import { CheckCircle2 } from 'lucide-react'
import { DigitalTicket } from '@/components/digital-ticket'
import { TicketActions } from '@/components/ticket-actions'
import { isValidCode } from '@/lib/booking-cookie'
import { describeBooking } from '@/lib/booking-view'
import { store } from '@/lib/store'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Your e-ticket — Movie Magic', robots: { index: false } }

export default async function TicketPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  if (!isValidCode(code)) notFound()
  const raw = await store.get(code)
  if (!raw) notFound()
  if (raw.status !== 'paid') redirect(`/checkout/${code}`)
  const b = describeBooking(raw)

  const payload = [
    'MOVIEMAGIC',
    b.code,
    b.movieTitle,
    b.theatreName,
    `${b.showDate} ${b.showTime}`,
    `SEATS:${b.seats.join(',')}`,
    `PAID:${b.total}`,
  ].join('|')
  const qr = await QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 360,
    color: { dark: '#121826', light: '#fbf7ee' },
  })

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="flex flex-col items-center gap-2 text-center print:hidden" role="status">
        <CheckCircle2 className="size-12 text-success" aria-hidden="true" />
        <h1 className="font-heading text-3xl font-bold">Booking confirmed</h1>
        <p className="text-muted-foreground">
          Payment of the full amount was successful. Your e-ticket has been saved to{' '}
          <Link href="/bookings" className="text-foreground underline underline-offset-4">
            My Bookings
          </Link>
          .
        </p>
      </div>
      <DigitalTicket booking={b} qr={qr} />
      <TicketActions code={b.code} />
    </main>
  )
}
