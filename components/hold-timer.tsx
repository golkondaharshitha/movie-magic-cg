'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export function HoldTimer({ expiresAt }: { expiresAt: string }) {
  const router = useRouter()
  const end = Date.parse(expiresAt)
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => {
      const ms = end - Date.now()
      setLeft(Math.max(0, ms))
      if (ms <= 0) router.refresh()
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [end, router])

  if (left === null) return <span className="font-mono font-semibold">--:--</span>
  const m = Math.floor(left / 60000)
  const s = Math.floor((left % 60000) / 1000)
  return (
    <span className="font-mono font-semibold text-primary" aria-live="off">
      {m.toString().padStart(2, '0')}:{s.toString().padStart(2, '0')}
    </span>
  )
}
