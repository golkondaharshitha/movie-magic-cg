import { NextResponse } from 'next/server'
import { parseShowKey, presoldSeats } from '@/lib/shows'
import { store } from '@/lib/store'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('show') ?? ''
  const show = parseShowKey(key)
  if (!show) return NextResponse.json({ error: 'Show not found' }, { status: 404 })
  const taken = new Set([...presoldSeats(show.key), ...(await store.takenSeats(show.key))])
  return NextResponse.json({ taken: [...taken] }, { headers: { 'Cache-Control': 'no-store' } })
}
