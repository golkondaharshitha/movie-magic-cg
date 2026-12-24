'use server'

import { randomBytes } from 'node:crypto'
import { redirect } from 'next/navigation'
import { addMyBookingCode, getMyBookingCodes, isValidCode } from '@/lib/booking-cookie'
import { MAX_SEATS, parseShowKey, presoldSeats, priceBreakdown, seatCategory } from '@/lib/shows'
import { HOLD_MINUTES, SeatConflictError, store } from '@/lib/store'

export type ActionState = {
  error?: string
  fieldErrors?: Record<string, string>
  values?: Record<string, string>
} | null

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function bookingCode() {
  const bytes = randomBytes(10)
  return 'MM' + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

function str(fd: FormData, key: string, max = 200) {
  const v = fd.get(key)
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

export async function createBooking(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const show = parseShowKey(str(fd, 'show', 120))
  if (!show) return { error: 'This show is no longer available. Please pick another showtime.' }

  const seats = [...new Set(str(fd, 'seats', 400).split(',').filter(Boolean))]
  if (seats.length === 0) return { error: 'Please select at least one seat.' }
  if (seats.length > MAX_SEATS) return { error: `You can book up to ${MAX_SEATS} seats at a time.` }
  if (seats.some((s) => !seatCategory(s))) return { error: 'One or more selected seats are invalid.' }

  const name = str(fd, 'name', 80)
  const email = str(fd, 'email', 120).toLowerCase()
  const phone = str(fd, 'phone', 20).replace(/[\s-]/g, '')
  const fieldErrors: Record<string, string> = {}
  if (name.length < 2) fieldErrors.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fieldErrors.email = 'Enter a valid email address.'
  if (!/^(\+91)?[6-9]\d{9}$/.test(phone)) fieldErrors.phone = 'Enter a valid 10-digit Indian mobile number.'
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: { name, email, phone } }

  const presold = new Set(presoldSeats(show.key))
  if (seats.some((s) => presold.has(s))) return { error: 'Some seats were just booked by someone else. Please choose again.' }

  const price = priceBreakdown(show.theatre, seats)
  const code = bookingCode()
  try {
    await store.create({
      code,
      showKey: show.key,
      movieId: show.movie.id,
      theatreId: show.theatre.id,
      showDate: show.date,
      showTime: show.time,
      seats,
      subtotal: price.subtotal,
      convenience: price.convenience,
      gst: price.gst,
      total: price.total,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      status: 'pending',
      paymentMethod: null,
      paymentRef: null,
      failureReason: null,
      attempts: 0,
      createdAt: new Date().toISOString(),
      paidAt: null,
    })
  } catch (e) {
    if (e instanceof SeatConflictError) return { error: 'Some seats were just booked by someone else. Please choose again.' }
    console.error('createBooking failed', e)
    return { error: 'We could not reserve your seats. Please try again.' }
  }
  await addMyBookingCode(code)
  redirect(`/checkout/${code}`)
}

function luhn(num: string) {
  let sum = 0
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
}

export async function payBooking(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const code = str(fd, 'code', 20)
  if (!isValidCode(code) || !(await getMyBookingCodes()).includes(code)) {
    return { error: 'Booking not found for this device.' }
  }
  const booking = await store.get(code)
  if (!booking) return { error: 'Booking not found.' }
  if (booking.status === 'paid') redirect(`/ticket/${code}`)
  if (booking.status === 'expired') return { error: `Your seat hold expired after ${HOLD_MINUTES} minutes. Please book again.` }

  const method = str(fd, 'method', 20)
  const fieldErrors: Record<string, string> = {}
  let declineReason: string | null = null
  let methodLabel = ''

  if (method === 'card') {
    const number = str(fd, 'cardNumber', 30).replace(/\s/g, '')
    const expiry = str(fd, 'expiry', 7)
    const cvv = str(fd, 'cvv', 4)
    const holder = str(fd, 'cardName', 80)
    if (!/^\d{13,19}$/.test(number) || !luhn(number)) fieldErrors.cardNumber = 'Enter a valid card number.'
    const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry)
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) fieldErrors.expiry = 'Use MM/YY.'
    else {
      const exp = new Date(Date.UTC(2000 + Number(m[2]), Number(m[1]), 1))
      if (exp.getTime() <= Date.now()) fieldErrors.expiry = 'This card has expired.'
    }
    if (!/^\d{3,4}$/.test(cvv)) fieldErrors.cvv = 'Enter the 3-digit CVV.'
    if (holder.length < 2) fieldErrors.cardName = 'Enter the name on card.'
    if (number.endsWith('0002')) declineReason = 'Card declined by the issuing bank.'
    if (number.endsWith('9995')) declineReason = 'Insufficient funds.'
    methodLabel = `Card •••• ${number.slice(-4)}`
  } else if (method === 'upi') {
    const vpa = str(fd, 'vpa', 60).toLowerCase()
    if (!/^[a-z0-9.\-_]{2,}@[a-z]{2,}$/.test(vpa)) fieldErrors.vpa = 'Enter a valid UPI ID, e.g. name@okaxis.'
    if (vpa.startsWith('fail')) declineReason = 'UPI payment was declined by the payer’s bank.'
    methodLabel = `UPI ${vpa}`
  } else if (method === 'netbanking') {
    const bank = str(fd, 'bank', 40)
    if (!bank) fieldErrors.bank = 'Select your bank.'
    methodLabel = `Net Banking · ${bank}`
  } else {
    return { error: 'Choose a payment method.' }
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  await new Promise((r) => setTimeout(r, 1400))

  if (declineReason) {
    await store.markFailed(code, methodLabel, declineReason)
    redirect(`/checkout/${code}?status=failed`)
  }
  const ref = 'pay_' + randomBytes(9).toString('hex')
  const paid = await store.markPaid(code, methodLabel, ref)
  if (!paid) return { error: 'Payment could not be completed because this booking is no longer active.' }
  redirect(`/ticket/${code}`)
}
