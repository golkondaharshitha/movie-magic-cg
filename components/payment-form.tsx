'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { CreditCard, Landmark, Loader2, ShieldCheck, Smartphone } from 'lucide-react'
import { payBooking, type ActionState } from '@/app/actions'
import { formatINR } from '@/lib/time'
import { cn } from '@/lib/utils'

const METHODS = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'netbanking', label: 'Net Banking', icon: Landmark },
] as const

const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Bank of Baroda']

export function PaymentForm({ code, total }: { code: string; total: number }) {
  const [method, setMethod] = useState<(typeof METHODS)[number]['id']>('upi')
  const [state, action] = useActionState<ActionState, FormData>(payBooking, null)
  const fe = state?.fieldErrors ?? {}

  return (
    <form action={action} className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5" noValidate>
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="method" value={method} />
      <div role="tablist" aria-label="Payment method" className="grid grid-cols-3 gap-2">
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={method === m.id}
            onClick={() => setMethod(m.id)}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-sm font-medium transition-colors',
              method === m.id ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-secondary',
            )}
          >
            <m.icon className="size-5" aria-hidden="true" />
            {m.label}
          </button>
        ))}
      </div>

      {state?.error ? (
        <p role="alert" className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      {method === 'upi' ? (
        <div className="flex flex-col gap-4">
          <Input label="UPI ID" name="vpa" placeholder="yourname@okaxis" autoComplete="off" error={fe.vpa} />
          <Hint>Use any valid UPI ID to succeed. IDs starting with “fail” simulate a declined payment.</Hint>
        </div>
      ) : null}
      {method === 'card' ? (
        <div className="flex flex-col gap-4">
          <Input label="Card number" name="cardNumber" inputMode="numeric" autoComplete="cc-number" placeholder="4111 1111 1111 1111" error={fe.cardNumber} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Expiry (MM/YY)" name="expiry" autoComplete="cc-exp" placeholder="08/29" error={fe.expiry} />
            <Input label="CVV" name="cvv" type="password" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} error={fe.cvv} />
          </div>
          <Input label="Name on card" name="cardName" autoComplete="cc-name" error={fe.cardName} />
          <Hint>Test cards: 4111 1111 1111 1111 succeeds · 4000 0000 0000 0002 is declined · 4000 0000 0000 9995 has insufficient funds.</Hint>
        </div>
      ) : null}
      {method === 'netbanking' ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bank" className="text-sm font-medium">
            Bank
          </label>
          <select id="bank" name="bank" defaultValue="" className="h-11 rounded-lg border border-input bg-background px-3" aria-invalid={Boolean(fe.bank)}>
            <option value="" disabled>
              Select your bank
            </option>
            {BANKS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          {fe.bank ? <p className="text-xs text-destructive">{fe.bank}</p> : null}
        </div>
      ) : null}

      <PayButton total={total} />
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-success" aria-hidden="true" /> Test-mode payment gateway · no real money is charged
      </p>
    </form>
  )
}

function PayButton({ total }: { total: number }) {
  const { pending } = useFormStatus()
  return (
    <>
      <button
        type="submit"
        disabled={pending}
        className="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {pending ? 'Processing payment… do not refresh' : `Pay ${formatINR(total)}`}
      </button>
      <p className="sr-only" aria-live="polite">
        {pending ? 'Processing payment' : ''}
      </p>
    </>
  )
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-secondary px-3 py-2 text-xs leading-relaxed text-muted-foreground">{children}</p>
}

function Input({ label, name, error, ...props }: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-err` : undefined}
        className={cn('h-11 rounded-lg border bg-background px-3', error ? 'border-destructive' : 'border-input')}
        {...props}
      />
      {error ? (
        <p id={`${name}-err`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
