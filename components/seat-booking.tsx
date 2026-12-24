'use client'

import { useActionState, useState } from 'react'
import useSWR from 'swr'
import { ArrowLeft, Loader2, Lock } from 'lucide-react'
import { createBooking, type ActionState } from '@/app/actions'
import type { SeatCategory } from '@/lib/cinemas'
import type { SeatRow } from '@/lib/shows'
import { formatINR } from '@/lib/time'
import { cn } from '@/lib/utils'

type Summary = {
  movie: string
  poster: string
  language: string
  theatre: string
  city: string
  date: string
  time: string
  formats: string
}

type Props = {
  showKey: string
  layout: SeatRow[]
  prices: Record<SeatCategory, number>
  maxSeats: number
  feePerSeat: number
  gstRate: number
  summary: Summary
}

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error('Failed to load seats')
    return r.json() as Promise<{ taken: string[] }>
  })

export function SeatBooking({ showKey, layout, prices, maxSeats, feePerSeat, gstRate, summary }: Props) {
  const { data, error, isLoading, mutate } = useSWR(`/api/seats?show=${encodeURIComponent(showKey)}`, fetcher, {
    refreshInterval: 15000,
  })
  const taken = new Set(data?.taken ?? [])
  const [selected, setSelected] = useState<string[]>([])
  const [step, setStep] = useState<'seats' | 'review'>('seats')
  const [state, action, pending] = useActionState<ActionState, FormData>(async (prev, fd) => {
    const res = await createBooking(prev, fd)
    if (res?.error) {
      mutate()
      setSelected([])
      setStep('seats')
    }
    return res
  }, null)

  const categoryOf = (seat: string) => layout.find((r) => seat.startsWith(r.row) && /^\d+$/.test(seat.slice(r.row.length)))!.category
  const validSelected = selected.filter((s) => !taken.has(s))
  const subtotal = validSelected.reduce((a, s) => a + prices[categoryOf(s)], 0)
  const convenience = validSelected.length * feePerSeat
  const gst = Math.round(convenience * gstRate)
  const total = subtotal + convenience + gst

  function toggle(seat: string) {
    setSelected((cur) => (cur.includes(seat) ? cur.filter((s) => s !== seat) : cur.length >= maxSeats ? cur : [...cur, seat]))
  }

  const sortedSeats = [...validSelected].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {step === 'seats' ? (
        <section aria-labelledby="seat-title" className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="seat-title" className="font-heading text-xl font-bold">
              Select seats
            </h2>
            <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="size-4 rounded border border-success/70" aria-hidden="true" /> Available
              </li>
              <li className="flex items-center gap-2">
                <span className="size-4 rounded bg-primary" aria-hidden="true" /> Selected
              </li>
              <li className="flex items-center gap-2">
                <span className="size-4 rounded bg-muted" aria-hidden="true" /> Sold
              </li>
            </ul>
          </div>
          {state?.error ? (
            <p role="alert" className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {state.error}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              Could not load seat availability. Please refresh.
            </p>
          ) : null}

          <div className="overflow-x-auto pb-2">
            <div className={cn('mx-auto flex w-max flex-col gap-1.5 transition-opacity', isLoading && 'opacity-40')} aria-busy={isLoading}>
              {(['Recliner', 'Prime', 'Classic'] as SeatCategory[]).map((cat) => (
                <div key={cat} className="flex flex-col gap-1.5">
                  <p className="mt-3 border-b border-border pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {cat} — {formatINR(prices[cat])}
                  </p>
                  {layout
                    .filter((r) => r.category === cat)
                    .map((r) => (
                      <div key={r.row} className="flex items-center gap-1.5">
                        <span className="w-5 text-center text-xs text-muted-foreground" aria-hidden="true">
                          {r.row}
                        </span>
                        <div className={cn('flex gap-1.5', cat === 'Recliner' && 'gap-3 px-8')}>
                          {r.seats.map((n, i) => {
                            if (n === null) return <span key={`gap-${i}`} className="w-4" aria-hidden="true" />
                            const id = `${r.row}${n}`
                            const isTaken = taken.has(id)
                            const isSel = selected.includes(id) && !isTaken
                            return (
                              <button
                                key={id}
                                type="button"
                                disabled={isTaken || isLoading}
                                aria-pressed={isSel}
                                aria-label={`Seat ${id}, ${cat}, ${formatINR(prices[cat])}${isTaken ? ', sold' : ''}`}
                                onClick={() => toggle(id)}
                                className={cn(
                                  'flex items-center justify-center rounded text-[10px] font-medium transition-colors',
                                  cat === 'Recliner' ? 'h-8 w-9' : 'size-7',
                                  isTaken && 'cursor-not-allowed bg-muted text-transparent',
                                  isSel && 'bg-primary text-primary-foreground',
                                  !isTaken && !isSel && 'border border-success/70 text-success hover:bg-success/20',
                                )}
                              >
                                {n}
                              </button>
                            )
                          })}
                        </div>
                        <span className="w-5 text-center text-xs text-muted-foreground" aria-hidden="true">
                          {r.row}
                        </span>
                      </div>
                    ))}
                </div>
              ))}
              <div className="mt-8 flex flex-col items-center gap-2">
                <div className="h-2 w-4/5 rounded-t-[100%] bg-gradient-to-b from-primary/80 to-primary/0" aria-hidden="true" />
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">All eyes this way</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">You can select up to {maxSeats} seats.</p>
        </section>
      ) : (
        <section aria-labelledby="review-title" className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-4 md:p-6">
          <button type="button" onClick={() => setStep('seats')} className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to seats
          </button>
          <h2 id="review-title" className="font-heading text-xl font-bold">
            Review your booking
          </h2>
          <div className="flex gap-4 rounded-xl border border-border bg-background p-4">
            <img src={summary.poster} alt={`${summary.movie} poster`} className="w-20 rounded-md ring-1 ring-border" />
            <dl className="grid flex-1 grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Movie</dt>
              <dd className="font-semibold">{summary.movie} ({summary.language})</dd>
              <dt className="text-muted-foreground">Theatre</dt>
              <dd>{summary.theatre}, {summary.city}</dd>
              <dt className="text-muted-foreground">Show</dt>
              <dd>{summary.date} · {summary.time}</dd>
              <dt className="text-muted-foreground">Seats</dt>
              <dd className="font-mono font-semibold text-primary">{sortedSeats.join(', ')}</dd>
            </dl>
          </div>
          <form action={action} className="flex flex-col gap-4" noValidate>
            <input type="hidden" name="show" value={showKey} />
            <input type="hidden" name="seats" value={sortedSeats.join(',')} />
            <h3 className="font-heading font-semibold">Contact details for your e-ticket</h3>
            <Field label="Full name" name="name" autoComplete="name" defaultValue={state?.values?.name} error={state?.fieldErrors?.name} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} error={state?.fieldErrors?.email} />
              <Field
                label="Mobile number"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="98765 43210"
                defaultValue={state?.values?.phone}
                error={state?.fieldErrors?.phone}
              />
            </div>
            <button
              type="submit"
              disabled={pending || validSelected.length === 0}
              className="mt-2 flex h-12 items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
              {pending ? 'Reserving seats…' : `Proceed to pay ${formatINR(total)}`}
            </button>
            <p className="text-center text-xs text-muted-foreground">Seats are held for 10 minutes while you complete payment.</p>
          </form>
        </section>
      )}

      <aside aria-label="Booking summary" className="flex flex-col gap-4 self-start rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-20">
        <h2 className="font-heading text-lg font-bold">Booking summary</h2>
        <p className="text-sm text-muted-foreground">{summary.formats}</p>
        {validSelected.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">No seats selected yet</p>
        ) : (
          <dl className="flex flex-col gap-2 text-sm">
            {(['Recliner', 'Prime', 'Classic'] as SeatCategory[]).map((cat) => {
              const seats = sortedSeats.filter((s) => categoryOf(s) === cat)
              if (!seats.length) return null
              return (
                <div key={cat} className="flex justify-between gap-4">
                  <dt>
                    {cat} × {seats.length} <span className="block font-mono text-xs text-muted-foreground">{seats.join(', ')}</span>
                  </dt>
                  <dd>{formatINR(seats.length * prices[cat])}</dd>
                </div>
              )
            })}
            <div className="flex justify-between gap-4 text-muted-foreground">
              <dt>Convenience fee</dt>
              <dd>{formatINR(convenience)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-muted-foreground">
              <dt>GST (18% on fee)</dt>
              <dd>{formatINR(gst)}</dd>
            </div>
            <div className="mt-2 flex justify-between gap-4 border-t border-border pt-3 font-heading text-lg font-bold">
              <dt>Total</dt>
              <dd className="text-primary">{formatINR(total)}</dd>
            </div>
          </dl>
        )}
        {step === 'seats' ? (
          <button
            type="button"
            disabled={validSelected.length === 0}
            onClick={() => setStep('review')}
            className="flex h-12 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {validSelected.length ? `Continue with ${validSelected.length} seat${validSelected.length > 1 ? 's' : ''}` : 'Select seats to continue'}
          </button>
        ) : null}
      </aside>
    </div>
  )
}

function Field({
  label,
  name,
  error,
  ...props
}: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cn('h-11 rounded-lg border bg-background px-3', error ? 'border-destructive' : 'border-input')}
        {...props}
      />
      {error ? (
        <p id={`${name}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
