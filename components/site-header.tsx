import Link from 'next/link'
import { Clapperboard, Ticket } from 'lucide-react'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="Movie Magic home">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Clapperboard className="size-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            Movie<span className="text-primary">Magic</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link href="/#now-showing" className="hidden rounded-md px-3 py-2 text-muted-foreground hover:text-foreground sm:block">
            Now Showing
          </Link>
          <Link href="/#coming-soon" className="hidden rounded-md px-3 py-2 text-muted-foreground hover:text-foreground sm:block">
            Coming Soon
          </Link>
          <Link
            href="/bookings"
            className="flex items-center gap-2 rounded-md border border-border px-3 py-2 font-medium hover:bg-secondary"
          >
            <Ticket className="size-4 text-primary" aria-hidden="true" />
            My Bookings
          </Link>
        </nav>
      </div>
    </header>
  )
}
