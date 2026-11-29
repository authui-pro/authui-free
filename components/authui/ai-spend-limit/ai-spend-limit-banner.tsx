"use client"

import { useState, type ComponentProps } from "react"
import { toast } from "sonner"

import { BellIcon, LockIcon, XIcon, InfoIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Toaster } from "@/components/ui/sonner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { SpendLimitRaisedGlassArt } from "../illustrations/spend-limit-raised-glass-art"
import { SpendMeter } from "./spend-meter"
import {
  formatCount,
  formatDay,
  formatMoment,
  formatMoney,
  monthOf,
  percentOf,
  shortMoney,
  toneOf,
  topUpsFit,
  topUpsLeft,
  type AtLimit,
  type TopUp,
} from "./spend"

// Copyright (c) 2026 AuthUI · ai-spend-limit-banner 1.0.0 · MIT License · https://authui.pro/license

/** Where the banner is: shown, the Raise limit dialog, "Limit raised", the top-ups popover, or hidden. */
export type SpendBannerView = "banner" | "raise" | "raised" | "top-ups" | "hidden"

export interface AiSpendLimitBannerProps {
  /** Spent on auto top-ups this month, in cents. */
  spent: number
  /** The monthly limit, in cents. */
  limit: number
  /** When the month's credits and the limit reset. */
  resetsAt: Date
  /** This month's auto top-ups (View top-ups). */
  topUps: readonly TopUp[]
  /** Credits left from the last top-up ("620 credits left from the last top-up."). */
  creditsLeft?: number
  /** What one auto top-up costs (cents) and buys (credits). */
  topUpPrice?: number
  topUpCredits?: number
  /** What happens at the limit. */
  atLimit?: AtLimit
  /** Alert thresholds in percent: ticks on the meter. */
  alerts?: readonly number[]
  /** Raises the limit (cents). Return an `AiError` (or throw) to keep the dialog open. */
  onRaiseLimit: (limit: number) => AiResult
  /** false: a member's view, without Raise limit. */
  canManage?: boolean
  /** After the banner is hidden (×); save it so it stays hidden until 100%. */
  onDismiss?: () => void
  /** Where the banner is (controlled); leave out to let the block keep it. */
  view?: SpendBannerView
  defaultView?: SpendBannerView
  onViewChange?: (view: SpendBannerView) => void
  currency?: string
  locale?: string
  className?: string
}

/** A value that is controlled when its prop is given, else kept here. */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/**
 * shadcn/ui's sonner `Toaster`, for "Banner hidden": mount it once in your layout (or keep your
 * own `<Toaster />`; one per app).
 */
export function SpendBannerToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/** Limits to raise to: the current one plus $25, $50 and $100. */
const raiseChoices = (limit: number) => [limit + 2500, limit + 5000, limit + 10000]

/**
 * A warning banner at 80% of the AI spend limit (the cap on auto top-ups of credits)
 * , with the spend on a meter
 * , how many top-ups still fit
 * , what happens at the limit
 * . Raise limit opens a dialog ("Limit raised" after it), View top-ups lists the month's top-ups,
 * × hides the banner.
 */
export function AiSpendLimitBanner({
  spent,
  limit: limitProp,
  resetsAt,
  topUps,
  creditsLeft,
  topUpPrice = 1000,
  topUpCredits = 1000,
  atLimit = "pause",
  alerts = [50, 80],
  onRaiseLimit,
  canManage = true,
  onDismiss,
  view: viewProp,
  defaultView = "banner",
  onViewChange,
  currency = "USD",
  locale = "en-US",
  className,
}: AiSpendLimitBannerProps) {
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [limit, setLimit] = useState(limitProp)
  const [choice, setChoice] = useState(() => raiseChoices(limitProp)[0] ?? limitProp)
  const raise = useAiAction()
  const money = (cents: number) => formatMoney(cents, currency, locale)
  const short = (cents: number) => shortMoney(cents, currency, locale)
  const percent = percentOf(spent, limit)
  const resets = formatDay(resetsAt, locale)
  // The month the limit is for: the day before it resets.
  const month = monthOf(new Date(resetsAt.getTime() - 86_400_000), locale)
  const total = topUps.reduce((sum, topUp) => sum + topUp.amount, 0)
  const credits = topUps.reduce((sum, topUp) => sum + topUp.credits, 0)

  async function submit() {
    if (await raise.run(() => onRaiseLimit(choice))) {
      setLimit(choice)
      setView("raised")
    }
  }

  function dismiss() {
    setView("hidden")
    onDismiss?.()
    toast("Banner hidden", { description: "It comes back at 100%." })
  }

  if (view === "hidden") return null

  return (
    <>
      <div
        role="status"
        className={cn(
          "flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-50",
          className,
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200 [&_svg]:size-4">
          <BellIcon />
        </span>
        <div className="grid min-w-0 flex-1 gap-2">
          <p className="m-0 text-sm font-semibold">
            You&apos;ve used {percent}% of this month&apos;s AI spend limit
          </p>
          <p className="m-0 text-[13px] text-pretty text-amber-900 dark:text-amber-100">
            <strong className="font-medium tabular-nums">
              {money(spent)} of {money(limit)}
            </strong>
            {` · ${topUpsFit(topUpsLeft(spent, limit, topUpPrice))}.`}
            {atLimit === "pause"
              ? ` At ${short(limit)}, auto top-up stops and Assistant pauses until ${resets}.`
              : ` At ${short(limit)}, top-ups continue and owners and admins get an email.`}
          </p>
          <div className="flex items-center gap-3">
            <SpendMeter
              percent={percent}
              tone={toneOf(percent)}
              label={`${money(spent)} of ${money(limit)} spent`}
              className="max-w-80 flex-1"
              trackClassName={
                toneOf(percent) === "neutral" ? undefined : "bg-amber-200/70 dark:bg-amber-900/50"
              }
              ticks={alerts}
            />
            <span className="text-[13px] whitespace-nowrap text-amber-900 dark:text-amber-100">
              Resets {resets}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {canManage && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-haspopup="dialog"
                onClick={() => {
                  setChoice(raiseChoices(limit)[0] ?? limit)
                  raise.setError(null)
                  setView("raise")
                }}
              >
                Raise limit…
              </Button>
            )}
            <Popover
              open={view === "top-ups"}
              onOpenChange={(open) => setView(open ? "top-ups" : "banner")}
            >
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto px-0 text-[13px] text-current underline"
                >
                  View top-ups
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="grid w-80 gap-3">
                <p className="m-0 text-sm font-medium">Auto top-ups in {month}</p>
                <ul className="m-0 grid list-none gap-2 p-0 text-[13px] tabular-nums">
                  {topUps.map((topUp) => (
                    <li key={topUp.at.getTime()} className="flex justify-between gap-4">
                      <span className="text-muted-foreground">
                        {formatMoment(topUp.at, locale)}
                      </span>
                      <span className="font-medium">
                        +{formatCount(topUp.credits, locale)} · {money(topUp.amount)}
                      </span>
                    </li>
                  ))}
                  <li className="flex justify-between gap-4 border-t pt-2 font-semibold">
                    <span>Total</span>
                    <span>
                      {formatCount(credits, locale)} · {money(total)}
                    </span>
                  </li>
                </ul>
                {creditsLeft !== undefined && (
                  <p className="text-muted-foreground m-0 text-[13px]">
                    {formatCount(creditsLeft, locale)} credits left from the last top-up.
                  </p>
                )}
              </PopoverContent>
            </Popover>
            <span className="inline-flex items-center gap-1.5 text-[13px] text-amber-900 dark:text-amber-100 [&_svg]:size-3.5">
              <LockIcon />
              Only owners and admins can change this.
            </span>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Dismiss"
          className="-mt-1 -mr-1 text-current hover:bg-amber-100 dark:hover:bg-amber-900/50"
          onClick={dismiss}
        >
          <XIcon />
        </Button>
      </div>

      <Dialog
        open={view === "raise" || view === "raised"}
        onOpenChange={(open) => {
          if (!open) setView("banner")
        }}
      >
        <DialogContent showCloseButton={view === "raise"} className="sm:max-w-md">
          {view === "raised" ? (
            <>
              <SpendLimitRaisedGlassArt />
              <DialogHeader className="text-left">
                <DialogTitle>Limit raised to {money(limit)}</DialogTitle>
                <DialogDescription>
                  Auto top-up keeps Assistant running for the rest of {month}. {money(spent)} is
                  spent so far.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button type="button" onClick={() => setView("banner")}>
                  Done
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Raise spend limit</DialogTitle>
                <DialogDescription>
                  Auto top-up buys {formatCount(topUpCredits, locale)} credits for{" "}
                  {short(topUpPrice)} each time. {money(spent)} is spent this month.
                </DialogDescription>
              </DialogHeader>
              <ToggleGroup
                type="single"
                variant="outline"
                aria-label="New monthly limit"
                className="flex-wrap"
                value={String(choice)}
                onValueChange={(value) => {
                  if (value) setChoice(Number(value))
                }}
              >
                {raiseChoices(limit).map((amount) => (
                  <ToggleGroupItem key={amount} value={String(amount)} className="tabular-nums">
                    {short(amount)}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <p className="text-muted-foreground m-0 flex items-start gap-2 rounded-lg border p-3 text-[13px] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
                <InfoIcon />
                <span>
                  Each {short(topUpPrice)} above {short(limit)} lets auto top-up buy{" "}
                  {formatCount(topUpCredits, locale)} more credits before {resets}.
                </span>
              </p>
              <ErrorText error={raise.error} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setView("banner")}>
                  Cancel
                </Button>
                <Button type="button" disabled={raise.pending} onClick={() => void submit()}>
                  Raise limit
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
