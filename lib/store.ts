import 'server-only'
import { neon } from '@neondatabase/serverless'

export type PaymentStatus = 'pending' | 'failed' | 'paid' | 'expired'

export type Booking = {
  code: string
  showKey: string
  movieId: number
  theatreId: string
  showDate: string
  showTime: string
  seats: string[]
  subtotal: number
  convenience: number
  gst: number
  total: number
  customerName: string
  customerEmail: string
  customerPhone: string
  status: PaymentStatus
  paymentMethod: string | null
  paymentRef: string | null
  failureReason: string | null
  attempts: number
  createdAt: string
  paidAt: string | null
}

export const HOLD_MINUTES = 10

export class SeatConflictError extends Error {}

const databaseUrl = process.env.DATABASE_URL
export const isPersistent = Boolean(databaseUrl)

type Row = Record<string, unknown>

function fromRow(r: Row): Booking {
  return {
    code: r.code as string,
    showKey: r.show_key as string,
    movieId: Number(r.movie_id),
    theatreId: r.theatre_id as string,
    showDate: r.show_date as string,
    showTime: r.show_time as string,
    seats: r.seats as string[],
    subtotal: Number(r.subtotal),
    convenience: Number(r.convenience),
    gst: Number(r.gst),
    total: Number(r.total),
    customerName: r.customer_name as string,
    customerEmail: r.customer_email as string,
    customerPhone: r.customer_phone as string,
    status: r.status as PaymentStatus,
    paymentMethod: (r.payment_method as string) ?? null,
    paymentRef: (r.payment_ref as string) ?? null,
    failureReason: (r.failure_reason as string) ?? null,
    attempts: Number(r.attempts ?? 0),
    createdAt: new Date(r.created_at as string).toISOString(),
    paidAt: r.paid_at ? new Date(r.paid_at as string).toISOString() : null,
  }
}

interface Store {
  takenSeats(showKey: string): Promise<string[]>
  create(b: Booking): Promise<void>
  get(code: string): Promise<Booking | null>
  list(codes: string[]): Promise<Booking[]>
  markPaid(code: string, method: string, ref: string): Promise<Booking | null>
  markFailed(code: string, method: string, reason: string): Promise<Booking | null>
}

function neonStore(url: string): Store {
  const sql = neon(url)
  let ready: Promise<unknown> | null = null
  const ensure = () =>
    (ready ??= (async () => {
      await sql`CREATE TABLE IF NOT EXISTS mm_bookings (
        code text PRIMARY KEY,
        show_key text NOT NULL,
        movie_id integer NOT NULL,
        theatre_id text NOT NULL,
        show_date text NOT NULL,
        show_time text NOT NULL,
        seats text[] NOT NULL,
        subtotal integer NOT NULL,
        convenience integer NOT NULL,
        gst integer NOT NULL,
        total integer NOT NULL,
        customer_name text NOT NULL,
        customer_email text NOT NULL,
        customer_phone text NOT NULL,
        status text NOT NULL,
        payment_method text,
        payment_ref text,
        failure_reason text,
        attempts integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now(),
        paid_at timestamptz
      )`
      await sql`CREATE TABLE IF NOT EXISTS mm_booking_seats (
        show_key text NOT NULL,
        seat text NOT NULL,
        booking_code text NOT NULL REFERENCES mm_bookings(code),
        PRIMARY KEY (show_key, seat)
      )`
    })())

  async function expireStale() {
    await sql.transaction([
      sql`DELETE FROM mm_booking_seats WHERE booking_code IN (
        SELECT code FROM mm_bookings WHERE status IN ('pending','failed')
        AND created_at < now() - make_interval(mins => ${HOLD_MINUTES}))`,
      sql`UPDATE mm_bookings SET status = 'expired' WHERE status IN ('pending','failed')
        AND created_at < now() - make_interval(mins => ${HOLD_MINUTES})`,
    ])
  }

  return {
    async takenSeats(showKey) {
      await ensure()
      await expireStale()
      const rows = await sql`SELECT seat FROM mm_booking_seats WHERE show_key = ${showKey}`
      return rows.map((r) => r.seat as string)
    },
    async create(b) {
      await ensure()
      await expireStale()
      try {
        await sql.transaction([
          sql`INSERT INTO mm_bookings (code, show_key, movie_id, theatre_id, show_date, show_time, seats,
            subtotal, convenience, gst, total, customer_name, customer_email, customer_phone, status)
            VALUES (${b.code}, ${b.showKey}, ${b.movieId}, ${b.theatreId}, ${b.showDate}, ${b.showTime}, ${b.seats},
            ${b.subtotal}, ${b.convenience}, ${b.gst}, ${b.total}, ${b.customerName}, ${b.customerEmail},
            ${b.customerPhone}, 'pending')`,
          sql`INSERT INTO mm_booking_seats (show_key, seat, booking_code)
            SELECT ${b.showKey}, s, ${b.code} FROM unnest(${b.seats}::text[]) AS s`,
        ])
      } catch (e) {
        if (e instanceof Error && /duplicate key|unique/i.test(e.message)) throw new SeatConflictError()
        throw e
      }
    },
    async get(code) {
      await ensure()
      await expireStale()
      const rows = await sql`SELECT * FROM mm_bookings WHERE code = ${code}`
      return rows[0] ? fromRow(rows[0]) : null
    },
    async list(codes) {
      if (codes.length === 0) return []
      await ensure()
      const rows = await sql`SELECT * FROM mm_bookings WHERE code = ANY(${codes}) ORDER BY created_at DESC`
      return rows.map(fromRow)
    },
    async markPaid(code, method, ref) {
      const rows = await sql`UPDATE mm_bookings SET status = 'paid', payment_method = ${method},
        payment_ref = ${ref}, failure_reason = NULL, attempts = attempts + 1, paid_at = now()
        WHERE code = ${code} AND status IN ('pending','failed') RETURNING *`
      return rows[0] ? fromRow(rows[0]) : null
    },
    async markFailed(code, method, reason) {
      const rows = await sql`UPDATE mm_bookings SET status = 'failed', payment_method = ${method},
        failure_reason = ${reason}, attempts = attempts + 1
        WHERE code = ${code} AND status IN ('pending','failed') RETURNING *`
      return rows[0] ? fromRow(rows[0]) : null
    },
  }
}

type MemoryState = { bookings: Map<string, Booking>; seats: Map<string, string> }

function memoryStore(): Store {
  const g = globalThis as unknown as { __mmStore?: MemoryState }
  const state = (g.__mmStore ??= { bookings: new Map(), seats: new Map() })

  function expireStale() {
    const cutoff = Date.now() - HOLD_MINUTES * 60_000
    for (const b of state.bookings.values()) {
      if ((b.status === 'pending' || b.status === 'failed') && Date.parse(b.createdAt) < cutoff) {
        b.status = 'expired'
        for (const s of b.seats) state.seats.delete(`${b.showKey}|${s}`)
      }
    }
  }

  return {
    async takenSeats(showKey) {
      expireStale()
      return [...state.seats.keys()].filter((k) => k.startsWith(`${showKey}|`)).map((k) => k.split('|')[1])
    },
    async create(b) {
      expireStale()
      if (b.seats.some((s) => state.seats.has(`${b.showKey}|${s}`))) throw new SeatConflictError()
      state.bookings.set(b.code, { ...b })
      for (const s of b.seats) state.seats.set(`${b.showKey}|${s}`, b.code)
    },
    async get(code) {
      expireStale()
      const b = state.bookings.get(code)
      return b ? { ...b } : null
    },
    async list(codes) {
      return codes
        .map((c) => state.bookings.get(c))
        .filter((b): b is Booking => Boolean(b))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async markPaid(code, method, ref) {
      const b = state.bookings.get(code)
      if (!b || (b.status !== 'pending' && b.status !== 'failed')) return null
      Object.assign(b, { status: 'paid', paymentMethod: method, paymentRef: ref, failureReason: null, attempts: b.attempts + 1, paidAt: new Date().toISOString() })
      return { ...b }
    },
    async markFailed(code, method, reason) {
      const b = state.bookings.get(code)
      if (!b || (b.status !== 'pending' && b.status !== 'failed')) return null
      Object.assign(b, { status: 'failed', paymentMethod: method, failureReason: reason, attempts: b.attempts + 1 })
      return { ...b }
    },
  }
}

export const store: Store = databaseUrl ? neonStore(databaseUrl) : memoryStore()
