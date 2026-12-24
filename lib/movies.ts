import rawMovies from './movies.json'
import { todayIST } from './time'

export type Language = 'Telugu' | 'Hindi' | 'English' | 'Tamil' | 'Malayalam'
export type MovieStatus = 'now' | 'soon'

export type Movie = {
  id: number
  title: string
  poster: string
  backdrop: string | null
  language: Language
  releaseDate: string
  releaseISO: string
  status: MovieStatus
  genres: string[]
  runtime: string | null
  score: number
  cert: string | null
  overview: string | null
  cast: string[]
  director: string | null
}

type RawMovie = Omit<Movie, 'releaseISO' | 'status' | 'language' | 'score'> & {
  language: string
  status: string
  score: number | null
}

export const LANGUAGES: Language[] = ['Telugu', 'Hindi', 'English', 'Tamil', 'Malayalam']

function toISO(date: string) {
  const d = new Date(`${date} 12:00:00 UTC`)
  if (Number.isNaN(d.getTime())) return '2026-12-01'
  return d.toISOString().slice(0, 10)
}

const today = todayIST()

export const MOVIES: Movie[] = (rawMovies as RawMovie[])
  .filter((m) => m.poster)
  .map((m) => {
    const releaseISO = toISO(m.releaseDate)
    return {
      ...m,
      language: m.language as Language,
      score: m.score ?? 0,
      releaseISO,
      status: (releaseISO <= today ? 'now' : 'soon') as MovieStatus,
    }
  })

export function getMovie(id: number) {
  return MOVIES.find((m) => m.id === id)
}

export function posterUrl(path: string, size: 'w342' | 'w500' | 'w780' = 'w500') {
  return `https://image.tmdb.org/t/p/${size}${path}`
}

export function backdropUrl(movie: Movie) {
  return movie.backdrop
    ? `https://image.tmdb.org/t/p/w1280${movie.backdrop}`
    : posterUrl(movie.poster, 'w780')
}

export function ratingLabel(movie: Movie) {
  return movie.score > 0 ? `${movie.score / 10}+` : null
}

export function certLabel(movie: Movie) {
  if (!movie.cert) return 'UA'
  return movie.cert
}
