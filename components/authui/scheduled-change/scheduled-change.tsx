"use client"

import { useId } from "react"
import { Undo2Icon, ArrowRightIcon, ReceiptIcon, TriangleAlertIcon, FolderIcon, UsersIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { RenewalCalendarDowngradeSceneArt } from "../illustrations/renewal-calendar-downgrade-scene-art"
import type { BillingError } from "../billing-kit/billing-error"
import { formatDate, formatDay } from "../billing-kit/format"
import { formatMoney } from "../billing-kit/format"
import type { BillingInterval, LineItem } from "../billing-kit/types"
import { ReadOnlyFooter, ViewOnlyBadge } from "../billing-payments-kit/billing-card"
import {
  ActionError,
  BillingCard,
  BillingCardFooter,
  BillingCardHeader,
} from "../billing-payments-kit/billing-card"
import { useBillingAction } from "../billing-payments-kit/use-billing-action"

// Copyright (c) 2026 AuthUI · scheduled-change 1.0.0 · MIT License · https://authui.pro/license

/** One side of a change: "Team" with "Monthly" and "10 seats · $150 / month" under it. */
export interface ChangeSide {
  label: string
  period?: string
  detail?: string
}

/** A plan change your backend has queued for the next renewal. */
export interface ScheduledChangeItem {
  id: string
  from: ChangeSide
  to: ChangeSide
  /** When it takes effect (the renewal), Unix seconds. */
  effectiveAt: number
  /** The card's title, e.g. "Downgrade to Pro scheduled". */
  title?: string
  requestedBy?: string
  /** When it was asked for, Unix seconds. */
  requestedAt?: number
}

/** Something lost on the date: "7 members lose access on Dec 27." `warn` marks it orange. */
export interface ScheduledLoss {
  text: string
  warn?: boolean
  icon?: "members" | "projects"
}

/** The first invoice after the change. Amounts in cents, tax apart. */
export interface ScheduledInvoice {
  /** Unix seconds. */
  date: number
  lines: readonly LineItem[]
  tax?: { label: string; amount: number }
  interval: BillingInterval
}

export interface ScheduledChangeProps {
  /** The change queued for the next renewal. */
  change: ScheduledChangeItem
  /** The workspace the subscription belongs to, e.g. "Example Inc.". */
  workspace: string
  /** The plan kept until the date, e.g. "Team" (the Keep button). */
  currentPlan: string
  /** What is lost on the date. */
  losses?: readonly ScheduledLoss[]
  /** The first invoice after the change. */
  nextInvoice?: ScheduledInvoice
  /** Undo the change (the Keep button). Return a `BillingError` to show it. */
  onUndo: (id: string) => Promise<void | BillingError>
  /** Opens your plan picker. */
  onChangePlan?: () => void
  /** False for members: the change shows as text with "Ask …" instead of the actions. */
  canManage?: boolean
  /** Who manages billing, e.g. "Jordan Doe". */
  billingContact?: string
  /** Asks the billing contact (members only). */
  onAskOwner?: () => void
  /** ISO 4217 code, default "USD". */
  currency?: string
  /** BCP 47 locale, default "en-US". */
  locale?: string
  className?: string
}

const TITLE = "Plan change scheduled"
const ICON_UNDO = (
  <Undo2Icon />
)

const ICON_ARROW = (
  <ArrowRightIcon className="size-4 flex-none" />
)

const ICON_RECEIPT = (
  <ReceiptIcon className="text-muted-foreground mt-0.5 size-4 flex-none" />
)

/** A loss line's icon: a warning, members or projects. */
function LossIcon({ loss }: { loss: ScheduledLoss }) {
  const className = cn(
    "mt-0.5 size-4 flex-none",
    loss.warn ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground",
  )
  if (loss.warn)
    return (
      <TriangleAlertIcon className={className} />
    )
  if (loss.icon === "projects")
    return (
      <FolderIcon className={className} />
    )
  return (
    <UsersIcon className={className} />
  )
}

/** "Team · Monthly". */
const sideTitle = (side: ChangeSide) => [side.label, side.period].filter(Boolean).join(" · ")

/** A month of the calendar picture: "Dec 2026", the blank days before the 1st (weeks start Monday). */
function monthOf(seconds: number, locale: string) {
  const date = new Date(seconds * 1000)
  const first = new Date(date.getFullYear(), date.getMonth(), 1)
  return {
    month: date.toLocaleDateString(locale, { month: "short", year: "numeric" }),
    day: date.getDate(),
    offset: (first.getDay() + 6) % 7,
    days: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate(),
  }
}

/** The invoice's subtotal, tax and total in cents. */
function totalsOf(invoice: ScheduledInvoice) {
  const subtotal = invoice.lines.reduce((sum, line) => sum + line.amount, 0)
  const tax = invoice.tax?.amount ?? 0
  return { subtotal, tax, total: subtotal + tax }
}

/**
 * A change waiting for the next renewal: now → from the date, what is lost, the first charge after
 * it, and Keep the current plan.
 */
export function ScheduledChange(props: ScheduledChangeProps) {
  const id = useId()
  const { change } = props
  const currency = props.currency ?? "USD"
  const locale = props.locale ?? "en-US"
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const canManage = props.canManage ?? true
  const contact = props.billingContact ?? "the owner"
  const { pending, error, run } = useBillingAction()

  const date = formatDate(change.effectiveAt, locale)
  const day = formatDay(change.effectiveAt, locale)
  const invoice = props.nextInvoice
  const totals = invoice && totalsOf(invoice)
  const losses = props.losses ?? []
  const title = change.title ?? TITLE
  const requested = [
    change.requestedAt !== undefined && `Scheduled ${formatDay(change.requestedAt, locale)}`,
    change.requestedBy && `by ${change.requestedBy}`,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <BillingCard labelledBy={`${id}-title`} className={props.className}>
      <div className="bg-muted/50 mx-1.5 mt-1.5 grid h-[188px] place-items-center overflow-hidden rounded-lg">
        <RenewalCalendarDowngradeSceneArt
          {...monthOf(change.effectiveAt, locale)}
          label={`${change.from.label} → ${change.to.label}`}
          className="max-w-full"
        />
      </div>
      <BillingCardHeader
        id={`${id}-title`}
        title={title}
        description={
          <>
            {props.workspace} stays on {props.currentPlan} until{" "}
            <span className="text-foreground font-medium">{date}</span>. The new plan starts at that
            renewal.
          </>
        }
        aside={canManage ? undefined : <ViewOnlyBadge />}
        className="pb-0"
      />
      <div className="grid gap-4 p-6">
        <div className="grid items-center gap-2 sm:grid-cols-[1fr_2rem_1fr]">
          <div className="grid gap-0.5 rounded-lg border px-3.5 py-3">
            <span className="text-muted-foreground text-xs">Now</span>
            <span className="font-semibold">{sideTitle(change.from)}</span>
            {change.from.detail && (
              <span className="text-muted-foreground text-xs tabular-nums">
                {change.from.detail}
              </span>
            )}
          </div>
          <span className="text-muted-foreground hidden place-items-center sm:grid">
            {ICON_ARROW}
          </span>
          <div className="grid gap-0.5 rounded-lg border border-dashed px-3.5 py-3">
            <span className="text-muted-foreground text-xs">From {date}</span>
            <span className="font-semibold">{sideTitle(change.to)}</span>
            {change.to.detail && (
              <span className="text-muted-foreground text-xs tabular-nums">{change.to.detail}</span>
            )}
          </div>
        </div>
        <ul className="grid gap-2">
          {losses.map((loss) => (
            <li key={loss.text} className="flex items-start gap-2.5">
              <LossIcon loss={loss} />
              <span>{loss.text}</span>
            </li>
          ))}
          {invoice && totals && (
            <li className="flex items-start gap-2.5 tabular-nums">
              {ICON_RECEIPT}
              <span>
                {`From ${day}: `}
                {invoice.tax && (
                  <>
                    {money(totals.subtotal)} + {invoice.tax.label} {money(totals.tax)} ={" "}
                  </>
                )}
                <span className="font-medium">{money(totals.total)}</span> / {invoice.interval}
              </span>
            </li>
          )}
        </ul>
        {error && <ActionError>{error.message}</ActionError>}
      </div>
      {canManage && (
        <BillingCardFooter status={requested}>
          {props.onChangePlan && (
            <Button type="button" variant="outline" onClick={props.onChangePlan}>
              Change plan
            </Button>
          )}
          <Button
            type="button"
            disabled={pending !== null}
            onClick={() => void run("keep", () => props.onUndo(change.id))}
          >
            {ICON_UNDO}
            {pending === "keep" ? "Keeping…" : `Keep ${props.currentPlan}`}
          </Button>
        </BillingCardFooter>
      )}
      {!canManage && <ReadOnlyFooter contact={contact} onAsk={props.onAskOwner} />}
    </BillingCard>
  )
}
