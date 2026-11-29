"use client"

import { useState } from "react"

import { XIcon, TriangleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { formatDate } from "../billing-kit/format"
import { formatMoney } from "../billing-kit/format"
import type { BillingInterval, LineItem } from "../billing-kit/types"
import { MemberLimitUiArt } from "../illustrations/member-limit-ui-art"

// Copyright (c) 2026 AuthUI · member-limit-upgrade 1.0.0 · MIT License · https://authui.pro/license

/** Tax as your backend computed it, e.g. `{ label: "VAT 19% (DE)", amount: 238 }`. */
export interface TaxLine {
  label: string
  amount: number
}

/** What the upgrade costs today, as your backend quotes it. Money in cents, times Unix seconds. */
export interface UpgradeQuote {
  /** Lines charged today before tax; a credit for unused time is a negative line. */
  lines: readonly LineItem[]
  tax?: TaxLine
  /** The regular charge after today, tax included, and when it is next made. */
  next?: { amount: number; date: number }
}

export interface MemberLimitUpgradeRequest {
  interval: BillingInterval
  /** The addresses to invite once the upgrade is through. */
  invitees: string[]
}

export interface MemberLimitUpgradeProps {
  workspaceName: string
  /** The plan today, e.g. "Pro". */
  currentPlanName: string
  /** The plan with more seats, e.g. "Team". */
  planName: string
  /** The addresses being invited that don't fit the current plan. */
  invitees: readonly string[]
  /** Members the current plan includes, and the fewest seats of the offered plan. */
  memberLimit: number
  minSeats?: number
  /** Today's charge for the seats the invite needs; quote again when the list changes. */
  quote?: UpgradeQuote
  /** The list changed: quote again for the new number of seats. */
  onInviteesChange?: (invitees: string[]) => void
  /** Upgrades, pays today's amount and sends the invites. Resolve with an error to show it. */
  onUpgrade: (request: MemberLimitUpgradeRequest) => Promise<void | BillingError> | void
  onCancel?: () => void
  currency?: string
  locale?: string
}

const TAX = "line" as "line" | "inclusive" | "none"
const PERIOD = "month" as BillingInterval
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * An invite that doesn't fit the plan's members: the addresses, the limit and the prorated price
 * of the seats they need, with a plain way out. Nothing is charged here: your backend quotes,
 * upgrades and invites.
 */
export function MemberLimitUpgrade(props: MemberLimitUpgradeProps) {
  const money = (cents: number) =>
    formatMoney(cents, { currency: props.currency, locale: props.locale })
  const canManage = true
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [invitees, setInvitees] = useState<string[]>(() => [...props.invitees])
  const [draft, setDraft] = useState("")

  const quote = props.quote
  const subtotal = quote?.lines.reduce((sum, line) => sum + line.amount, 0) ?? 0
  const tax = TAX === "none" ? undefined : quote?.tax
  const total = subtotal + (tax?.amount ?? 0)

  async function act() {
    setPending(true)
    setError(null)
    try {
      const result = await props.onUpgrade({ interval: PERIOD, invitees })
      if (result) setError(billingErrorMessage(result))
      else setDone(true)
    } catch {
      setError(billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }

  function addDraft() {
    const next = draft
      .split(/[\s,;]+/)
      .map((part) => part.trim())
      .filter((part) => EMAIL.test(part) && !invitees.includes(part))
    if (next.length === 0) return
    const all = [...invitees, ...next]
    setInvitees(all)
    setDraft("")
    props.onInviteesChange?.(all)
  }

  function remove(email: string) {
    const all = invitees.filter((item) => item !== email)
    setInvitees(all)
    props.onInviteesChange?.(all)
  }

  const title = "Invite members"
  const description = `${props.workspaceName} · ${props.currentPlanName}`

  const art = <MemberLimitUiArt className="max-w-full max-[400px]:hidden" />

  const body = (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor="member-limit-invitees" className="font-medium">
          Email addresses
        </label>
        <div className="focus-within:border-ring focus-within:ring-ring/50 flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border px-1.5 py-1 focus-within:ring-[3px]">
          {invitees.map((email) => (
            <span
              key={email}
              className="inline-flex h-6 items-center gap-1 rounded-md bg-orange-500/12 pr-1 pl-2 text-[13px] text-orange-700 dark:text-orange-400"
            >
              {email}
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Remove ${email}`}
                className="size-4 rounded-sm text-inherit hover:bg-orange-500/20 hover:text-inherit [&_svg]:size-3"
                onClick={() => remove(email)}
              >
                <XIcon />
              </Button>
            </span>
          ))}
          <Input
            id="member-limit-invitees"
            value={draft}
            placeholder={invitees.length === 0 ? "name@example.com" : undefined}
            className="h-6 w-auto min-w-12 flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
            onChange={(event) => setDraft(event.target.value)}
            onBlur={addDraft}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault()
                addDraft()
              }
            }}
          />
        </div>
      </div>
      {invitees.length > 0 && (
        <div
          role="status"
          className="grid grid-cols-[16px_1fr] gap-x-3 gap-y-0.5 rounded-lg border border-orange-500/35 bg-orange-500/8 px-4 py-3 text-orange-700 dark:text-orange-400 [&_svg]:mt-0.5 [&_svg]:size-4"
        >
          <TriangleAlertIcon />
          <span className="font-medium">
            {props.currentPlanName} includes {props.memberLimit}{" "}
            {props.memberLimit === 1 ? "member" : "members"}
          </span>
          <span className="col-start-2">
            Upgrade to {props.planName} to invite them.
            {props.minSeats ? ` ${props.planName} starts at ${String(props.minSeats)} seats.` : ""}
          </span>
        </div>
      )}
      {canManage && quote && (
        <div className="grid gap-2.5">
          <dl className="grid gap-2.5 text-[13px]">
            {quote.lines.map((line) => (
              <div key={line.id} className="flex items-baseline justify-between gap-4">
                <dt className="text-muted-foreground">
                  {line.label}
                  {line.detail && ` · ${line.detail}`}
                </dt>
                <dd
                  className={cn(
                    "tabular-nums",
                    line.amount < 0 && "text-emerald-700 dark:text-emerald-400",
                  )}
                >
                  {money(line.amount)}
                </dd>
              </div>
            ))}
            {TAX === "line" && tax && quote.lines.length > 1 && (
              <div className="flex justify-between gap-4 border-t pt-2.5">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{money(subtotal)}</dd>
              </div>
            )}
            {TAX === "line" && tax && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{tax.label}</dt>
                <dd className="tabular-nums">{money(tax.amount)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 border-t pt-2.5 font-semibold">
              <dt>
                Due today
                {TAX === "inclusive" && tax && (
                  <span className="text-muted-foreground font-normal">
                    {" "}
                    · incl. {tax.label} {money(tax.amount)}
                  </span>
                )}
              </dt>
              <dd className="tabular-nums">{money(total)}</dd>
            </div>
          </dl>
          {quote.next && (
            <p className="text-muted-foreground text-[13px]">
              Then {money(quote.next.amount)} / {PERIOD}
              {TAX === "none" ? "" : " incl. VAT"} from {formatDate(quote.next.date, props.locale)}.
            </p>
          )}
        </div>
      )}
    </div>
  )

  const footer = (
    <>
      {error && (
        <p role="alert" className="text-destructive text-[13px] sm:mr-auto">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="text-muted-foreground text-[13px] sm:mr-auto">
          {props.workspaceName} is now on {props.planName}. Invites sent.
        </p>
      )}
      {canManage && !done && (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            className="max-sm:order-2 max-sm:w-full"
            onClick={() => {
              props.onCancel?.()
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="max-sm:w-full"
            disabled={pending || invitees.length === 0}
            onClick={() => void act()}
          >
            {pending ? "Working…" : `Upgrade to ${props.planName} and invite`}
          </Button>
        </>
      )}
    </>
  )

  return (
    <section
      aria-labelledby="member-limit-title"
      className="bg-card text-card-foreground grid w-full max-w-[440px] gap-5 rounded-xl border pt-6 text-sm shadow-sm"
    >
      <div className="px-6">{art}</div>
      <header className="grid gap-1.5 px-6">
        <h2 id="member-limit-title" className="text-base leading-none font-semibold">
          {title}
        </h2>
        <p className="text-muted-foreground">{description}</p>
      </header>
      <div className="grid gap-4 px-6">{body}</div>
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t px-6 py-4">
        {footer}
      </footer>
    </section>
  )
}
