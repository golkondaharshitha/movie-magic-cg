import Link from 'next/link'
import { Star } from 'lucide-react'
import { posterUrl, ratingLabel, type Movie } from '@/lib/movies'
import { formatDateLong } from '@/lib/time'

export function MovieCard({ movie, priority = false }: { movie: Movie; priority?: boolean }) {
  const rating = ratingLabel(movie)
  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group flex flex-col gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-card ring-1 ring-border">
        <img
          src={posterUrl(movie.poster, 'w342')}
          srcSet={`${posterUrl(movie.poster, 'w342')} 342w, ${posterUrl(movie.poster, 'w500')} 500w`}
          sizes="(min-width: 1024px) 200px, 45vw"
          alt={`${movie.title} poster`}
          loading={priority ? 'eager' : 'lazy'}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2">
          <span className="rounded-md bg-background/85 px-2 py-1 text-xs font-semibold backdrop-blur">{movie.language}</span>
          {movie.status === 'soon' ? (
            <span className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">Coming Soon</span>
          ) : null}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-background/85 px-3 py-2 text-xs backdrop-blur">
          {rating ? (
            <span className="flex items-center gap-1 font-semibold">
              <Star className="size-3.5 fill-primary text-primary" aria-hidden="true" />
              {rating}
              <span className="sr-only">out of 10 on TMDB</span>
            </span>
          ) : (
            <span className="text-muted-foreground">{movie.status === 'soon' ? 'Not rated yet' : 'New release'}</span>
          )}
          <span className="text-muted-foreground">{movie.cert ?? 'UA'}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="text-pretty font-heading text-base font-semibold leading-snug group-hover:text-primary">{movie.title}</h3>
        <p className="text-sm text-muted-foreground">
          {movie.status === 'soon' ? `Releases ${formatDateLong(movie.releaseISO)}` : movie.genres.slice(0, 3).join(' / ')}
        </p>
      </div>
    </Link>
  )
}
