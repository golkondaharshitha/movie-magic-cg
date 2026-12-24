import 'server-only'
import { getCity, getTheatre } from './cinemas'
import { getMovie, posterUrl } from './movies'
import type { Booking } from './store'
import { formatDateLong, formatTime12 } from './time'

export function describeBooking(b: Booking) {
  const movie = getMovie(b.movieId)
  const theatre = getTheatre(b.theatreId)
  const city = theatre ? getCity(theatre.cityId) : undefined
  return {
    ...b,
    movieTitle: movie?.title ?? 'Movie',
    language: movie?.language ?? '',
    cert: movie?.cert ?? 'UA',
    runtime: movie?.runtime ?? null,
    poster: movie ? posterUrl(movie.poster, 'w342') : null,
    theatreName: theatre ? `${theatre.name}, ${theatre.area}` : b.theatreId,
    cityName: city?.name ?? '',
    formats: theatre?.formats.join(' · ') ?? '',
    dateLabel: formatDateLong(b.showDate),
    timeLabel: formatTime12(b.showTime),
  }
}

export type BookingView = ReturnType<typeof describeBooking>
