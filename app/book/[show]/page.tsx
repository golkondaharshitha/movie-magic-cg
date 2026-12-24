import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SeatBooking } from '@/components/seat-booking'
import { getCity } from '@/lib/cinemas'
import { parseShowKey, SEAT_LAYOUT, MAX_SEATS, CONVENIENCE_FEE_PER_SEAT, GST_RATE } from '@/lib/shows'
import { formatDateLong, formatTime12 } from '@/lib/time'
import { posterUrl } from '@/lib/movies'

export const dynamic = 'force-dynamic'

export default async function BookPage({ params }: { params: Promise<{ show: string }> }) {
  const show = parseShowKey((await params).show)
  if (!show) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="font-heading text-3xl font-bold">Show unavailable</h1>
        <p className="text-muted-foreground">This showtime has already started or no longer exists.</p>
        <Link href="/" className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
          Browse movies
        </Link>
      </main>
    )
  }
  const { movie, theatre, date, time } = show
  const city = getCity(theatre.cityId)

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
      <div className="mb-6 flex items-center gap-4 rounded-2xl border border-border bg-card p-3 md:p-4">
        <img src={posterUrl(movie.poster, 'w342')} alt={`${movie.title} poster`} className="w-14 rounded-md ring-1 ring-border md:w-16" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Link href={`/movie/${movie.id}#book`} className="flex w-fit items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Change showtime
          </Link>
          <h1 className="truncate font-heading text-lg font-bold md:text-xl">
            {movie.title} <span className="font-sans text-sm font-normal text-muted-foreground">· {movie.language} · {movie.cert ?? 'UA'}</span>
          </h1>
          <p className="truncate text-sm text-muted-foreground">
            {theatre.name}, {theatre.area}, {city?.name} · {formatDateLong(date)} · {formatTime12(time)}
          </p>
        </div>
      </div>
      <SeatBooking
        showKey={show.key}
        layout={SEAT_LAYOUT}
        prices={theatre.prices}
        maxSeats={MAX_SEATS}
        feePerSeat={CONVENIENCE_FEE_PER_SEAT}
        gstRate={GST_RATE}
        summary={{
          movie: movie.title,
          poster: posterUrl(movie.poster, 'w342'),
          language: movie.language,
          theatre: `${theatre.name}, ${theatre.area}`,
          city: city?.name ?? '',
          date: formatDateLong(date),
          time: formatTime12(time),
          formats: theatre.formats.join(' · '),
        }}
      />
    </main>
  )
}
