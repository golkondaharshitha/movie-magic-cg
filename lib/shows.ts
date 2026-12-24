import { getTheatre, theatresInCity, type SeatCategory, type Theatre } from './cinemas'
import { getMovie, type Movie } from './movies'
import { addDays, currentMinutesIST, todayIST } from './time'

export const BOOKING_DAYS = 5
export const CONVENIENCE_FEE_PER_SEAT = 30
export const GST_RATE = 0.18
export const MAX_SEATS = 10

const ALL_TIMES = ['09:15', '10:30', '12:45', '14:10', '16:00', '18:20', '19:30', '21:45', '22:40']

function hash(input: string) {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function bookableDates(movie: Movie) {
  const today = todayIST()
  const start = movie.releaseISO > today ? movie.releaseISO : today
  return Array.from({ length: BOOKING_DAYS }, (_, i) => addDays(start, i))
}

export function isBookable(movie: Movie) {
  return movie.releaseISO <= addDays(todayIST(), BOOKING_DAYS - 1)
}

function timesFor(movieId: number, theatreId: string, date: string) {
  const h = hash(`${movieId}|${theatreId}|${date}`)
  const count = 3 + (h % 3)
  const offset = h % ALL_TIMES.length
  const picks = new Set<string>()
  for (let i = 0; picks.size < count; i++) {
    picks.add(ALL_TIMES[(offset + i * 2) % ALL_TIMES.length])
  }
  return [...picks].sort()
}

export function showsForCity(movie: Movie, cityId: string, date: string) {
  const theatres = theatresInCity(cityId)
  const playing = theatres.filter((t, i) => hash(`${movie.id}|${t.id}`) % 10 < 7 || i < 3)
  const isToday = date === todayIST()
  const nowMin = currentMinutesIST() + 20
  return playing
    .map((theatre) => {
      const times = timesFor(movie.id, theatre.id, date).filter((t) => {
        if (!isToday) return true
        const [h, m] = t.split(':').map(Number)
        return h * 60 + m > nowMin
      })
      return { theatre, times }
    })
    .filter((s) => s.times.length > 0)
}

export type ShowRef = {
  movie: Movie
  theatre: Theatre
  date: string
  time: string
  key: string
}

export function showKey(movieId: number, theatreId: string, date: string, time: string) {
  return `${movieId}_${theatreId}_${date}_${time.replace(':', '')}`
}

export function parseShowKey(key: string): ShowRef | null {
  const m = /^(\d+)_([a-z0-9-]+)_(\d{4}-\d{2}-\d{2})_(\d{4})$/.exec(key)
  if (!m) return null
  const movie = getMovie(Number(m[1]))
  const theatre = getTheatre(m[2])
  if (!movie || !theatre) return null
  const date = m[3]
  const time = `${m[4].slice(0, 2)}:${m[4].slice(2)}`
  if (!bookableDates(movie).includes(date)) return null
  if (!timesFor(movie.id, theatre.id, date).includes(time)) return null
  if (date === todayIST()) {
    const [h, mm] = time.split(':').map(Number)
    if (h * 60 + mm <= currentMinutesIST()) return null
  }
  return { movie, theatre, date, time, key }
}

export type SeatRow = { row: string; category: SeatCategory; seats: (number | null)[] }

function rowSeats(count: number, gaps: number[]) {
  const out: (number | null)[] = []
  for (let n = 1; n <= count; n++) {
    out.push(n)
    if (gaps.includes(n)) out.push(null)
  }
  return out
}

export const SEAT_LAYOUT: SeatRow[] = [
  ...['L', 'K'].map((row) => ({ row, category: 'Recliner' as const, seats: rowSeats(10, [5]) })),
  ...['J', 'H', 'G', 'F', 'E', 'D'].map((row) => ({ row, category: 'Prime' as const, seats: rowSeats(18, [4, 14]) })),
  ...['C', 'B', 'A'].map((row) => ({ row, category: 'Classic' as const, seats: rowSeats(18, [4, 14]) })),
]

const SEAT_CATEGORY = new Map<string, SeatCategory>(
  SEAT_LAYOUT.flatMap((r) => r.seats.filter((n): n is number => n !== null).map((n) => [`${r.row}${n}`, r.category])),
)

export function seatCategory(seat: string) {
  return SEAT_CATEGORY.get(seat)
}

export function presoldSeats(key: string) {
  const all = [...SEAT_CATEGORY.keys()]
  const h = hash(key)
  const ratio = 0.15 + (h % 35) / 100
  return all.filter((s) => hash(`${key}#${s}`) % 1000 < ratio * 1000)
}

export function priceBreakdown(theatre: Theatre, seats: string[]) {
  const lines = seats.map((s) => {
    const category = seatCategory(s)!
    return { seat: s, category, price: theatre.prices[category] }
  })
  const subtotal = lines.reduce((a, l) => a + l.price, 0)
  const convenience = seats.length * CONVENIENCE_FEE_PER_SEAT
  const gst = Math.round(convenience * GST_RATE)
  return { lines, subtotal, convenience, gst, total: subtotal + convenience + gst }
}
