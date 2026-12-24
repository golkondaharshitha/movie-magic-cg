import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, Clock, Clapperboard, Star } from 'lucide-react'
import { ShowPicker, type CityShows } from '@/components/show-picker'
import { CITIES } from '@/lib/cinemas'
import { getMovie, MOVIES, posterUrl, ratingLabel } from '@/lib/movies'
import { bookableDates, isBookable, showKey, showsForCity } from '@/lib/shows'
import { formatDateLong } from '@/lib/time'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const movie = getMovie(Number((await params).id))
  if (!movie) return { title: 'Movie not found — Movie Magic' }
  return {
    title: `${movie.title} (${movie.language}) — Book Tickets | Movie Magic`,
    description: movie.overview ?? `Book tickets for ${movie.title} at theatres near you.`,
  }
}

export default async function MoviePage({ params }: Props) {
  const movie = getMovie(Number((await params).id))
  if (!movie) notFound()

  const rating = ratingLabel(movie)
  const bookable = isBookable(movie)
  const dates = bookable ? bookableDates(movie) : []
  const schedule: CityShows[] = bookable
    ? CITIES.map((city) => ({
        city,
        byDate: Object.fromEntries(
          dates.map((date) => [
            date,
            showsForCity(movie, city.id, date).map(({ theatre, times }) => ({
              theatre,
              times: times.map((time) => ({ time, key: showKey(movie.id, theatre.id, date, time) })),
            })),
          ]),
        ),
      }))
    : []

  const related = MOVIES.filter((m) => m.language === movie.language && m.id !== movie.id).slice(0, 6)

  return (
    <main>
      <section className="relative overflow-hidden border-b border-border">
        <img
          src={posterUrl(movie.poster, 'w780')}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full scale-110 object-cover opacity-35 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:flex-row md:px-6 md:py-12">
          <img
            src={posterUrl(movie.poster, 'w500')}
            alt={`${movie.title} official poster`}
            className="w-44 self-start rounded-xl shadow-2xl ring-1 ring-border md:w-72"
          />
          <div className="flex flex-1 flex-col gap-5">
            <Link href="/" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" aria-hidden="true" /> All movies
            </Link>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className={movie.status === 'now' ? 'rounded-md bg-success px-2.5 py-1 font-semibold text-primary-foreground' : 'rounded-md bg-primary px-2.5 py-1 font-semibold text-primary-foreground'}>
                {movie.status === 'now' ? 'Now Showing' : 'Coming Soon'}
              </span>
              <span className="rounded-md border border-border bg-background/60 px-2.5 py-1">{movie.language}</span>
              <span className="rounded-md border border-border bg-background/60 px-2.5 py-1">{movie.cert ?? 'Certification pending'}</span>
              <span className="rounded-md border border-border bg-background/60 px-2.5 py-1">2D</span>
            </div>
            <h1 className="text-balance font-heading text-4xl font-extrabold tracking-tight md:text-5xl">{movie.title}</h1>
            <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Rating</dt>
                <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
                <dd className="font-semibold">{rating ? `${rating} / 10 on TMDB` : 'Not yet rated'}</dd>
              </div>
              {movie.runtime ? (
                <div className="flex items-center gap-1.5">
                  <dt className="sr-only">Runtime</dt>
                  <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                  <dd>{movie.runtime}</dd>
                </div>
              ) : null}
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Release date</dt>
                <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
                <dd>{formatDateLong(movie.releaseISO)}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Genres</dt>
                <Clapperboard className="size-4 text-muted-foreground" aria-hidden="true" />
                <dd>{movie.genres.join(', ')}</dd>
              </div>
            </dl>
            <p className="max-w-2xl text-pretty leading-relaxed text-foreground/85">
              {movie.overview ?? 'Official synopsis has not been released yet. Stay tuned for updates closer to the release date.'}
            </p>
            <dl className="grid max-w-2xl gap-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6 sm:gap-y-2">
              {movie.director ? (
                <>
                  <dt className="text-muted-foreground">Director</dt>
                  <dd className="font-medium">{movie.director}</dd>
                </>
              ) : null}
              {movie.cast.length > 0 ? (
                <>
                  <dt className="text-muted-foreground">Cast</dt>
                  <dd className="font-medium">{movie.cast.join(', ')}</dd>
                </>
              ) : null}
            </dl>
          </div>
        </div>
      </section>

      <section id="book" aria-labelledby="book-title" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10 md:px-6">
        <h2 id="book-title" className="mb-6 font-heading text-2xl font-bold md:text-3xl">
          {bookable ? 'Book tickets' : 'Booking opens soon'}
        </h2>
        {bookable ? (
          <ShowPicker dates={dates} schedule={schedule} />
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center">
            <p className="font-heading text-lg font-semibold">Releasing {formatDateLong(movie.releaseISO)}</p>
            <p className="mt-1 text-muted-foreground">Advance booking opens a few days before release. Check back soon.</p>
          </div>
        )}
      </section>

      {related.length > 0 ? (
        <section aria-labelledby="related-title" className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 id="related-title" className="mb-6 font-heading text-xl font-bold">
            More {movie.language} movies
          </h2>
          <div className="grid grid-cols-3 gap-4 md:grid-cols-6">
            {related.map((m) => (
              <Link key={m.id} href={`/movie/${m.id}`} className="group flex flex-col gap-2">
                <img
                  src={posterUrl(m.poster, 'w342')}
                  alt={`${m.title} poster`}
                  loading="lazy"
                  className="aspect-[2/3] w-full rounded-lg object-cover ring-1 ring-border transition-opacity group-hover:opacity-80"
                />
                <span className="text-sm font-medium leading-snug group-hover:text-primary">{m.title}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  )
}
