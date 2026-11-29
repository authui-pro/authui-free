"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CalendarIcon, ZapIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { TeamOnUiArt } from "../illustrations/team-on-ui-art"
import { TeamPlanSwitchUiArt } from "../illustrations/team-plan-switch-ui-art"
import { UsageTeamUiArt } from "../illustrations/usage-team-ui-art"
import { UsageToastUiArt } from "../illustrations/usage-toast-ui-art"
import {
  toneOf,
  formatCount,
  type CreditUsage,
  type UsageDetails,
  availableOf,
  formatDate,
  type UpgradeOffer,
  formatTokens,
  formatReset,
} from "./usage"
import {
  UsageFigure,
  UsageMeter,
  UsageBadge,
  UsageDetailsSheet,
  UpgradeDialog,
  UpgradedDialog,
} from "./usage-parts"

// Copyright (c) 2026 AuthUI · token-usage-meter 1.0.0 · MIT License · https://authui.pro/license

/** What is open over the card. */
export type TokenUsageMeterView = "card" | "usage" | "upgrade" | "upgraded"

export interface TokenUsageMeterProps {
  /** This period's credits; after an upgrade, pass the new plan's. */
  usage: CreditUsage
  /** Your workspace's name, for the sheet and the dialogs. */
  workspaceName?: string
  /** By model and by member, for the "Usage details" sheet. Without it, no View usage. */
  details?: UsageDetails
  /** Exports the period as CSV (the sheet's Export CSV). Without it, no button. */
  onExportCsv?: () => AiResult
  /** The next plan, for Upgrade and its dialogs. */
  upgrade?: UpgradeOffer
  /**
   * Upgrades the workspace on your backend; then pass the new `usage`. Return an `AiError` (or
   * throw) to keep the dialog open with the error. Without it (or `upgrade`), no Upgrade.
   */
  onUpgrade?: () => AiResult
  /** What is open (controlled); leave out to let the block keep it. */
  view?: TokenUsageMeterView
  defaultView?: TokenUsageMeterView
  onViewChange?: (view: TokenUsageMeterView) => void
  locale?: string
  /** The time zone dates are shown in; default the viewer's. */
  timeZone?: string
  /** "Now" for "in 3 days"; default the current time. */
  now?: string | number | Date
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
 * An AI usage card: credits used of the plan's with a meter in the usage tones (warn from 80%,
 * a percent badge and the 80% tick,
 * the reset date,
 * input and output tokens,
 * requests today,
 * View usage (a sheet by model and member),
 * Upgrade (a plan dialog, then "You're on Team"),
 * and a picture of the meter in its tone.
 */
export function TokenUsageMeter({
  usage,
  workspaceName = "your workspace",
  details,
  onExportCsv,
  upgrade,
  onUpgrade,
  view: viewProp,
  defaultView = "card",
  onViewChange,
  locale,
  timeZone,
  now,
  className,
}: TokenUsageMeterProps) {
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const action = useAiAction()
  const format = { locale, timeZone, now }
  const tone = toneOf(usage.used, usage.limit)
  const Art = tone === "ok" ? UsageTeamUiArt : UsageToastUiArt
  const canDetail = Boolean(details)
  const canUpgrade = Boolean(upgrade && onUpgrade)
  return (
    <>
      <Card className={cn("w-full max-w-sm", className)}>
        <CardHeader>
          <CardTitle>AI usage</CardTitle>
          <CardDescription>
            {usage.plan} plan · {usage.period}
          </CardDescription>
          <CardAction>
            <Art className="-mt-1" />
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3">
            <UsageFigure
              used={usage.used}
              rest={`of ${formatCount(usage.limit, locale)} credits`}
              locale={locale}
              badge={<UsageBadge used={usage.used} limit={usage.limit} />}
            />
            <UsageMeter
              used={usage.used}
              limit={usage.limit}
              tick
            />
          </div>
          <p className="text-muted-foreground m-0 flex items-center gap-2 text-[13px] [&_svg]:size-4">
            <CalendarIcon />
            {formatReset(usage.resetsAt, format)}
          </p>
          {usage.tokens && (
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-1 rounded-lg border p-3">
                <span className="text-muted-foreground text-[13px]">Input tokens</span>
                <span className="font-semibold tabular-nums">
                  {formatTokens(usage.tokens.input, locale)}
                </span>
              </div>
              <div className="grid gap-1 rounded-lg border p-3">
                <span className="text-muted-foreground text-[13px]">Output tokens</span>
                <span className="font-semibold tabular-nums">
                  {formatTokens(usage.tokens.output, locale)}
                </span>
              </div>
            </div>
          )}
          {usage.requestsToday !== undefined && (
            <p className="text-muted-foreground m-0 flex items-center gap-2 text-[13px] [&_svg]:size-4">
              <ZapIcon />
              {formatCount(usage.requestsToday, locale)} requests today
            </p>
          )}
        </CardContent>
        {(canDetail || canUpgrade) && (
          <CardFooter className="flex-wrap justify-end gap-2 border-t">
            <ErrorText error={view === "card" ? action.error : null} className="mr-auto" />
            {canDetail && (
              <Button type="button" variant="outline" onClick={() => setView("usage")}>
                View usage
              </Button>
            )}
            {canUpgrade && upgrade && (
              <Button type="button" onClick={() => setView("upgrade")}>
                Upgrade to {upgrade.plan}
              </Button>
            )}
          </CardFooter>
        )}
      </Card>

      {details && (
        <UsageDetailsSheet
          open={view === "usage"}
          onOpenChange={(open) => setView(open ? "usage" : "card")}
          description={`${workspaceName} · ${details.range}`}
          used={usage.used}
          limit={usage.limit}
          note={formatReset(usage.resetsAt, format)}
          models={details.models}
          members={details.members}
          tokens={details.tokens}
          onExportCsv={onExportCsv && (() => void action.run(onExportCsv))}
          exporting={action.pending}
          error={view === "usage" ? action.error : null}
          locale={locale}
        />
      )}
      {upgrade && (
        <>
          <UpgradeDialog
            open={view === "upgrade"}
            onOpenChange={(open) => setView(open ? "upgrade" : "card")}
            art={<TeamPlanSwitchUiArt />}
            title={`Upgrade ${workspaceName} to ${upgrade.plan}?`}
            description={upgrade.description}
            points={upgrade.points}
            confirm={`Upgrade to ${upgrade.plan}`}
            pending={action.pending}
            error={view === "upgrade" ? action.error : null}
            onConfirm={() => {
              if (!onUpgrade) return
              void action.run(onUpgrade).then((ok) => ok && setView("upgraded"))
            }}
          />
          <UpgradedDialog
            open={view === "upgraded"}
            onOpenChange={(open) => setView(open ? "upgraded" : "card")}
            art={<TeamOnUiArt />}
            title={`You're on ${upgrade.plan}`}
            description={upgrade.upgraded}
            meta={`${formatCount(availableOf(usage), locale)} credits available · resets ${formatDate(usage.resetsAt, format)}`}
          />
        </>
      )}
    </>
  )
}
