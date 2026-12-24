import 'server-only'
import { cookies } from 'next/headers'

const COOKIE = 'mm_bookings'
const CODE_RE = /^MM[A-Z0-9]{10}$/

export async function getMyBookingCodes() {
  const raw = (await cookies()).get(COOKIE)?.value ?? ''
  return raw.split('.').filter((c) => CODE_RE.test(c))
}

export async function addMyBookingCode(code: string) {
  const existing = await getMyBookingCodes()
  const next = [code, ...existing.filter((c) => c !== code)].slice(0, 40)
  ;(await cookies()).set(COOKIE, next.join('.'), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
}

export function isValidCode(code: string) {
  return CODE_RE.test(code)
}
