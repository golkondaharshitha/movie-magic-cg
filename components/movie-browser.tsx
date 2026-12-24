'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { MovieCard } from './movie-card'
import type { Language, Movie } from '@/lib/movies'
import { cn } from '@/lib/utils'

const LANGS: (Language | 'All')[] = ['All', 'Telugu', 'Hindi', 'English', 'Tamil', 'Malayalam']

export function MovieBrowser({ movies }: { movies: Movie[] }) {
  const [lang, setLang] = useState<Language | 'All'>('All')
  const [genre, setGenre] = useState('All')
  const [query, setQuery] = useState('')

  const genres = useMemo(() => ['All', ...[...new Set(movies.flatMap((m) => m.genres))].sort()], [movies])

  const filtered = movies.filter(
    (m) =>
      (lang === 'All' || m.language === lang) &&
      (genre === 'All' || m.genres.includes(genre)) &&
      (!query || m.title.toLowerCase().includes(query.toLowerCase()) || m.cast.some((c) => c.toLowerCase().includes(query.toLowerCase()))),
  )
  const now = filtered.filter((m) => m.status === 'now')
  const soon = filtered.filter((m) => m.status === 'soon')

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 md:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter by language" className="scrollbar-none flex gap-2 overflow-x-auto">
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                  lang === l ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary',
                )}
              >
                {l}
                {l !== 'All' ? (
                  <span className={cn('ml-1.5 text-xs', lang === l ? 'opacity-70' : 'text-muted-foreground')}>
                    {movies.filter((m) => m.language === l).length}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <label className="relative flex-1 md:w-64">
              <span className="sr-only">Search movies or cast</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies or cast"
                className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground"
              />
            </label>
            <label className="sr-only" htmlFor="genre-filter">
              Genre
            </label>
            <select
              id="genre-filter"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            >
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All genres' : g}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <MovieSection id="now-showing" title="Now Showing" subtitle="In theatres — book your seats today" movies={now} />
      <MovieSection id="coming-soon" title="Coming Soon" subtitle="Upcoming theatrical releases" movies={soon} />
    </div>
  )
}

function MovieSection({ id, title, subtitle, movies }: { id: string; title: string; subtitle: string; movies: Movie[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4 border-b border-border pb-3">
        <div>
          <h2 id={`${id}-title`} className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <span className="text-sm text-muted-foreground">{movies.length} movies</span>
      </div>
      {movies.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
          No movies match your filters.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {movies.map((m, i) => (
            <MovieCard key={m.id} movie={m} priority={i < 6} />
          ))}
        </div>
      )}
    </section>
  )
}
