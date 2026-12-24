'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Check, Copy, Printer } from 'lucide-react'

export function TicketActions({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex flex-wrap justify-center gap-3 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="flex h-11 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
      >
        <Printer className="size-4" aria-hidden="true" /> Print / Save PDF
      </button>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
        className="flex h-11 items-center gap-2 rounded-lg border border-border px-5 font-semibold hover:bg-secondary"
      >
        {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy booking ID'}
      </button>
      <Link href="/" className="flex h-11 items-center rounded-lg border border-border px-5 font-semibold hover:bg-secondary">
        Book another movie
      </Link>
    </div>
  )
}
