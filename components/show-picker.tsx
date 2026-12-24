'use client'

import Link from 'next/link'
import { useState } from 'react'
import { MapPin } from 'lucide-react'
import type { City, Theatre } from '@/lib/cinemas'
import { formatDateParts, formatINR, formatTime12 } from '@/lib/time'
import { cn } from '@/lib/utils'

export type CityShows = {
  city: City
  byDate: Record<string, { theatre: Theatre; times: { time: string; key: string }[] }[]>
}

export function ShowPicker({ dates, schedule }: { dates: string[]; schedule: CityShows[] }) {
  const [cityId, setCityId] = useState(schedule[0].city.id)
  const [date, setDate] = useState(dates[0])
  const [area, setArea] = useState('All areas')

  const current = schedule.find((s) => s.city.id === cityId)!
  const shows = (current.byDate[date] ?? []).filter((s) => area === 'All areas' || s.theatre.area === area)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <div className="flex flex-col gap-2">
          <label htmlFor="city" className="text-sm font-medium text-muted-foreground">
            City
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" aria-hidden="true" />
            <select
              id="city"
              value={cityId}
              onChange={(e) => {
                setCityId(e.target.value)
                setArea('All areas')
              }}
              className="h-11 w-full rounded-lg border border-input bg-card pl-9 pr-3 font-medium"
            >
              {schedule.map(({ city }) => (
                <option key={city.id} value={city.id}>
                  {city.name}, {city.state}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <span id="date-label" className="text-sm font-medium text-muted-foreground">
            Date
          </span>
          <div role="radiogroup" aria-labelledby="date-label" className="scrollbar-none flex gap-2 overflow-x-auto">
            {dates.map((d) => {
              const p = formatDateParts(d)
              const active = d === date
              return (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setDate(d)}
                  className={cn(
                    'flex min-w-16 shrink-0 flex-col items-center rounded-lg border px-3 py-1.5 transition-colors',
                    active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-secondary',
                  )}
                >
                  <span className="text-xs uppercase">{p.weekday}</span>
                  <span className="font-heading text-lg font-bold leading-tight">{p.day}</span>
                  <span className="text-xs">{p.month}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div role="group" aria-label="Filter by area" className="scrollbar-none flex gap-2 overflow-x-auto">
        {['All areas', ...current.city.areas].map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={area === a}
            onClick={() => setArea(a)}
            className={cn(
              'shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors',
              area === a ? 'border-foreground bg-foreground text-background' : 'border-border hover:bg-secondary',
            )}
          >
            {a}
          </button>
        ))}
      </div>

      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {shows.length === 0 ? (
          <li className="p-8 text-center text-muted-foreground">No shows available for this selection. Try another date or area.</li>
        ) : (
          shows.map(({ theatre, times }) => (
            <li key={theatre.id} className="flex flex-col gap-4 p-4 md:flex-row md:items-start md:gap-8 md:p-5">
              <div className="flex flex-col gap-1 md:w-72 md:shrink-0">
                <h3 className="font-heading font-semibold">
                  {theatre.name}, {theatre.area}
                </h3>
                <p className="text-xs text-muted-foreground">{theatre.formats.join(' · ')}</p>
                <p className="text-xs text-muted-foreground">
                  Classic {formatINR(theatre.prices.Classic)} · Prime {formatINR(theatre.prices.Prime)} · Recliner{' '}
                  {formatINR(theatre.prices.Recliner)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {times.map(({ time, key }) => (
                  <Link
                    key={key}
                    href={`/book/${key}`}
                    className="rounded-lg border border-success/50 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success hover:text-primary-foreground"
                  >
                    {formatTime12(time)}
                  </Link>
                ))}
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
