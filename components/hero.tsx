'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Clock, Star, Ticket } from 'lucide-react'
import { posterUrl, ratingLabel, type Movie } from '@/lib/movies'
import { cn } from '@/lib/utils'

export function Hero({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const movie = movies[index]

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setIndex((i) => (i + 1) % movies.length), 6000)
    return () => clearInterval(t)
  }, [paused, movies.length])

  const rating = ratingLabel(movie)

  return (
    <section
      aria-label="Featured movies"
      className="relative overflow-hidden border-b border-border"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <img
        key={movie.id}
        src={posterUrl(movie.poster, 'w780')}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-2xl animate-in fade-in duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1fr_auto] md:items-center md:px-6 md:py-16">
        <div key={movie.id} className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-md bg-primary px-2.5 py-1 font-semibold text-primary-foreground">Now Showing</span>
            <span className="rounded-md border border-border bg-background/60 px-2.5 py-1">{movie.language}</span>
            {movie.cert ? <span className="rounded-md border border-border bg-background/60 px-2.5 py-1">{movie.cert}</span> : null}
          </div>
          <h1 className="text-balance font-heading text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">{movie.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {rating ? (
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star className="size-4 fill-primary text-primary" aria-hidden="true" /> {rating} TMDB
              </span>
            ) : null}
            {movie.runtime ? (
              <span className="flex items-center gap-1">
                <Clock className="size-4" aria-hidden="true" /> {movie.runtime}
              </span>
            ) : null}
            <span>{movie.genres.join(' · ')}</span>
          </div>
          {movie.overview ? <p className="max-w-xl text-pretty leading-relaxed text-foreground/85">{movie.overview}</p> : null}
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/movie/${movie.id}#book`}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Ticket className="size-4" aria-hidden="true" /> Book tickets
            </Link>
            <Link
              href={`/movie/${movie.id}`}
              className="inline-flex h-11 items-center rounded-lg border border-border bg-background/60 px-5 font-semibold hover:bg-secondary"
            >
              View details
            </Link>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4">
          <img
            key={`p-${movie.id}`}
            src={posterUrl(movie.poster, 'w500')}
            alt={`${movie.title} poster`}
            className="hidden w-60 rounded-xl shadow-2xl ring-1 ring-border animate-in fade-in zoom-in-95 duration-500 md:block lg:w-72"
          />
          <div role="tablist" aria-label="Choose featured movie" className="flex gap-2">
            {movies.map((m, i) => (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={i === index}
                aria-label={m.title}
                onClick={() => setIndex(i)}
                className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-8 bg-primary' : 'w-4 bg-foreground/30 hover:bg-foreground/60')}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
