"use client"

import { useId, type ReactNode } from "react"

import { Undo2Icon, ArrowRightIcon, UsersIcon, RepeatIcon, CalendarClockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { BillingError } from "../billing-kit/billing-error"
import { formatDate, formatDay } from "../billing-kit/format"
import type { LineItem } from "../billing-kit/types"
import type { BillingInterval } from "../billing-kit/types"
import { formatMoney } from "../billing-kit/format"
import { ReadOnlyFooter, ViewOnlyBadge } from "../billing-payments-kit/billing-card"
import {
  ActionError,
  BillingCard,
  BillingCardFooter,
  BillingCardHeader,
  StatusBadge,
} from "../billing-payments-kit/billing-card"
import { useBillingAction } from "../billing-payments-kit/use-billing-action"

// Copyright (c) 2026 AuthUI · pending-changes 1.0.0 · MIT License · https://authui.pro/license

export type PendingChangeKind = "plan" | "seats" | "billingPeriod"

/** One side of a change: "Team" with "Monthly" after it. */
export interface ChangeSide {
  label: string
  period?: string
}

/** A change your backend has queued for the next renewal. */
export interface PendingChange {
  id: string
  kind: PendingChangeKind
  from: ChangeSide
  to: ChangeSide
  /** When it takes effect (the renewal), Unix seconds. */
  effectiveAt: number
  requestedBy?: string
  /** When it was asked for, Unix seconds. */
  requestedAt?: number
  /** A line under the change, e.g. "Starts Dec 27 · no charge today". */
  note?: string
  /** A badge after the new value, e.g. "Save 20%". */
  badge?: string
}

/** The invoice on the date with the changes. Amounts in cents, tax apart. */
export interface PendingInvoice {
  /** Unix seconds. */
  date: number
  lines: readonly LineItem[]
  tax?: { label: string; amount: number }
  interval: BillingInterval
  /** When it renews after that, Unix seconds ("Renews Dec 27, 2027 at the same price"). */
  renewsAt?: number
}

export interface PendingChangesProps {
  /** The queued changes, in the order they were asked for. */
  changes: readonly PendingChange[]
  /** One line on what stays until then, e.g. "Until then you keep 10 seats on monthly billing." */
  summary?: string
  /** The invoice on the date with these changes. */
  nextInvoice?: PendingInvoice
  /** What would be charged without the changes: "$178.50 on Dec 27, then monthly". */
  withoutChanges?: { amount: number; date: number; interval: BillingInterval }
  /** Undo one change. Return a `BillingError` to show it. */
  onUndo: (id: string) => Promise<void | BillingError>
  /** Undo every queued change at once. */
  onUndoAll?: () => Promise<void | BillingError>
  /** False for members: the queue shows as text with "Ask …" instead of the actions. */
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

/** The kinds this block lists (others in `changes` are left out). */
const KINDS = new Set<PendingChangeKind>([
  "seats",
  "billingPeriod",
])

const ICON_UNDO = (
  <Undo2Icon />
)

const ICON_ARROW = (
  <ArrowRightIcon className="size-4 flex-none" />
)

/** A kind's icon in its tile. */
function KindIcon({ kind }: { kind: PendingChangeKind }) {
  if (kind === "seats")
    return (
      <UsersIcon />
    )
  if (kind === "billingPeriod")
    return (
      <RepeatIcon />
    )
  return (
    <CalendarClockIcon />
  )
}

/** "Team · Monthly". */
const sideTitle = (side: ChangeSide) => [side.label, side.period].filter(Boolean).join(" · ")

/** The invoice's subtotal, tax and total in cents. */
function totalsOf(invoice: PendingInvoice) {
  const subtotal = invoice.lines.reduce((sum, line) => sum + line.amount, 0)
  const tax = invoice.tax?.amount ?? 0
  return { subtotal, tax, total: subtotal + tax }
}

/** Every change queued for the next renewal, each with Undo, and the invoice they make. */
export function PendingChanges(props: PendingChangesProps) {
  const id = useId()
  const currency = props.currency ?? "USD"
  const locale = props.locale ?? "en-US"
  const money = (cents: number) => formatMoney(cents, { currency, locale })
  const canManage = props.canManage ?? true
  const contact = props.billingContact ?? "the owner"
  const { pending, error, run } = useBillingAction()
  const changes = props.changes.filter((change) => KINDS.has(change.kind))
  const first = changes[0]
  const upcoming = props.nextInvoice
  const totals = upcoming && totalsOf(upcoming)
  const without = props.withoutChanges
  return (
    <BillingCard labelledBy={`${id}-title`} className={props.className}>
      <BillingCardHeader
        id={`${id}-title`}
        title="Upcoming changes"
        description={
          <>
            {first
              ? `Applied at the next renewal on ${formatDate(first.effectiveAt, locale)}.`
              : "Nothing is scheduled."}
            {props.summary && ` ${props.summary}`}
          </>
        }
        aside={
          <>
            {!canManage && <ViewOnlyBadge />}
            {changes.length > 0 && <StatusBadge>{changes.length} pending</StatusBadge>}
          </>
        }
        className="pb-5"
      />
      {changes.length > 0 && (
        <ul className="border-t">
          {changes.map((change) => (
            <ChangeRow
              key={change.id}
              change={change}
              locale={locale}
              action={
                canManage && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={pending !== null}
                    onClick={() => void run(change.id, () => props.onUndo(change.id))}
                  >
                    {ICON_UNDO}
                    {pending === change.id ? "Undoing…" : "Undo"}
                  </Button>
                )
              }
            />
          ))}
        </ul>
      )}
      {upcoming && totals && (
        <div className="px-6 pt-5">
          <div className="bg-muted/50 grid gap-2 rounded-lg px-4 py-3.5 tabular-nums">
            <h3 className="text-muted-foreground text-[13px] font-medium">
              Invoice on {formatDate(upcoming.date, locale)} with these changes
            </h3>
            {upcoming.lines.map((line) => (
              <div key={line.id} className="flex justify-between gap-3">
                <span>{line.label}</span>
                <span>{money(line.amount)}</span>
              </div>
            ))}
            {upcoming.tax && (
              <div className="flex justify-between gap-3">
                <span>{upcoming.tax.label}</span>
                <span>{money(totals.tax)}</span>
              </div>
            )}
            <div className="flex justify-between gap-3 border-t pt-2 font-semibold">
              <span>Total</span>
              <span>{money(totals.total)}</span>
            </div>
            {upcoming.renewsAt !== undefined && (
              <p className="text-muted-foreground text-[13px]">
                Renews {formatDate(upcoming.renewsAt, locale)} at the same price.
              </p>
            )}
          </div>
        </div>
      )}
      <div className="px-6 pt-4">{error && <ActionError>{error.message}</ActionError>}</div>
      {canManage && (
        <BillingCardFooter
          className="mt-2"
          status={
            without && (
              <>
                Without changes:{" "}
                <span className="text-foreground tabular-nums">{money(without.amount)}</span> on{" "}
                {formatDay(without.date, locale)}, then{" "}
                {without.interval === "year" ? "yearly" : "monthly"}
              </>
            )
          }
        >
          {props.onUndoAll && changes.length > 1 && (
            <Button
              type="button"
              variant="outline"
              disabled={pending !== null}
              onClick={() => void run("all", () => props.onUndoAll!())}
            >
              {pending === "all" ? "Undoing…" : "Undo all"}
            </Button>
          )}
        </BillingCardFooter>
      )}
      {!canManage && <ReadOnlyFooter className="mt-2" contact={contact} onAsk={props.onAskOwner} />}
    </BillingCard>
  )
}

/** A row of the queue: the kind's tile, "Seats 10 → 8", a line under it, Undo. */
function ChangeRow({
  change,
  locale,
  action,
}: {
  change: PendingChange
  locale: string
  action: ReactNode
}) {
  const label =
    change.kind === "seats" ? "Seats" : change.kind === "billingPeriod" ? "Billing" : "Plan"
  const requested =
    change.requestedBy !== undefined || change.requestedAt !== undefined
      ? [
          change.requestedBy && `Requested by ${change.requestedBy}`,
          change.requestedAt !== undefined &&
            `${change.requestedBy ? "" : "Requested "}${formatDate(change.requestedAt, locale)}`,
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined
  return (
    <li className="flex flex-wrap items-center gap-3.5 border-b px-6 py-3.5">
      <span
        aria-hidden="true"
        className="bg-muted text-foreground grid size-9 flex-none place-items-center rounded-md [&_svg]:size-4"
      >
        <KindIcon kind={change.kind} />
      </span>
      <div className="grid min-w-0 flex-1 basis-56">
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {label}
          <s className="text-muted-foreground font-normal tabular-nums no-underline">
            {sideTitle(change.from)}
          </s>
          <span className="sr-only">to</span>
          <span className="text-muted-foreground" aria-hidden="true">
            {ICON_ARROW}
          </span>
          <span className="tabular-nums">{sideTitle(change.to)}</span>
          {change.badge && <StatusBadge tone="ok">{change.badge}</StatusBadge>}
        </span>
        <span className="text-muted-foreground text-[13px]">
          {[requested, change.note].filter(Boolean).join(" · ")}
        </span>
      </div>
      {action}
    </li>
  )
}
