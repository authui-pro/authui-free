"use client"

import { useState, type ReactNode } from "react"

import { HourglassIcon, PencilIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { PlanStepUpTonalArt } from "../illustrations/plan-step-up-tonal-art"
import { ProUpgradeTonalArt } from "../illustrations/pro-upgrade-tonal-art"
import { QuotaCreditsAddedTonalArt } from "../illustrations/quota-credits-added-tonal-art"
import { formatCredits, type QuotaMessage } from "./quota"
import { timeLeft, useCountdown } from "./quota"
import type { QuotaPack } from "./quota"
import { QuotaChat, QuotaComposer } from "./quota-chat"
import { CreditsMeter } from "./quota-chat"
import { DailyCredits } from "./quota-parts"
import { BuyPackDialog } from "./quota-parts"
import { ResultDialog } from "./quota-parts"
import { UpgradeDialog } from "./quota-parts"

// Copyright (c) 2026 AuthUI · ai-quota-reached 1.0.0 · MIT License · https://authui.pro/license

/**
 * Where the chat is: at the daily limit (the status panel in place of the prompt input), in a
 * dialog (buy a pack, its result, upgrade, its result), unlocked (the prompt input back with the
 * draft) or after the draft was sent.
 */
export type QuotaView = "limit" | "buy" | "bought" | "upgrade" | "upgraded" | "unlocked" | "sent"

export interface AiQuotaReachedProps {
  /** The conversation so far. */
  messages: readonly QuotaMessage[]
  /** Sends a message once the chat is unlocked; resolve with the answer (or an `AiError`). */
  onSend: (text: string) => AiResult<QuotaMessage>
  /** Thumbs under the last answer; hidden when left out. */
  onFeedback?: (message: QuotaMessage, rating: "good" | "bad") => void
  /** Credits used today (the daily credits card). */
  used?: number
  /** The daily allowance (Free: 50). */
  limit?: number
  /** When new credits come, in words ("00:00 UTC"). */
  resetTime?: string
  /** When new credits come (the countdown counts to it). */
  resetAt: Date | string | number
  /** Tick every second (off: computed once). */
  liveCountdown?: boolean
  /** The message the person couldn't send: kept, and put back in the box once unlocked. */
  draft?: string
  /** What a message costs, in the daily credits card. */
  rates?: string
  /** The daily credits card starts open. */
  defaultUsageOpen?: boolean
  /** The pack offered; default 1,000 credits for $10. */
  pack?: QuotaPack
  /** The saved card, as you show it. */
  card?: string
  /** Charges the card for the pack. Return an `AiError` (or throw) to keep the dialog open. */
  onBuy: () => AiResult
  /** When the pack's credits expire ("Nov 28, 2027"). */
  purchasedExpireOn?: string
  /** The plan to upgrade to, what it gives ("2,000 credits a month") and adds. */
  plan?: { name: string; credits: string; description: string; perks: readonly string[] }
  /** Upgrades the workspace. Return an `AiError` (or throw) to keep the dialog open. */
  onUpgrade: () => AiResult
  /** Your workspace's name, for "Example Inc. now has…". */
  workspaceName?: string
  /** Your assistant's name ("Assistant"). */
  assistantName?: string
  /** Your assistant's logo instead of the sparkle. */
  avatar?: ReactNode
  /** Where the chat is (controlled); leave out to let the block keep it. */
  view?: QuotaView
  defaultView?: QuotaView
  onViewChange?: (view: QuotaView) => void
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
 * The assistant's chat at a Free plan's daily limit: the history stays readable and the prompt
 * input gives way to "You've used today's 50 credits"
 * with a live countdown
 * and the kept draft
 * . Buy a pack (pay dialog, then "credits added")
 * . Upgrade (what the plan adds, then "You're on Pro")
 * . Once unlocked the prompt input comes back with the draft. AI Elements `Conversation`,
 * `Message`, `Context`, `PromptInput`; shadcn/ui `Dialog`.
 */
export function AiQuotaReached({
  messages,
  onSend,
  onFeedback,
  used = 50,
  limit = 50,
  resetTime = "00:00 UTC",
  resetAt,
  liveCountdown = true,
  draft = "",
  rates = "Atlas Mini 1 credit per message · Atlas 4 credits per message",
  defaultUsageOpen,
  pack = { credits: 1000, price: 10 },
  card,
  onBuy,
  purchasedExpireOn,
  plan = {
    name: "Pro",
    credits: "2,000 credits a month",
    description: "Pro gives the whole workspace 2,000 credits a month and adds Atlas Vision.",
    perks: ["2,000 credits a month for the workspace", "Atlas Vision"],
  },
  onUpgrade,
  workspaceName = "your workspace",
  assistantName = "Assistant",
  avatar,
  view: viewProp,
  defaultView = "limit",
  onViewChange,
  className,
}: AiQuotaReachedProps) {
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [text, setText] = useState(draft)
  const [sent, setSent] = useState<readonly QuotaMessage[]>([])
  const [outgoing, setOutgoing] = useState<string | null>(null)
  const sending = useAiAction()
  const left = useCountdown(resetAt, liveCountdown)

  const open = view === "unlocked" || view === "sent"
  const resetLine = `New credits at ${resetTime} · ${timeLeft(left)}`

  async function send(message: string) {
    setOutgoing(message)
    setText("")
    const box: { answer?: QuotaMessage } = {}
    const ok = await sending.run(async () => {
      const result = await onSend(message)
      if (isAiError(result)) return result
      box.answer = result
    })
    setOutgoing(null)
    const answer = box.answer
    if (ok && answer) {
      setSent((list) => [
        ...list,
        { id: `sent-${String(list.length)}`, from: "user", text: message },
        answer,
      ])
      setView("sent")
    } else {
      setText(message)
    }
  }

  const meter = open ? undefined : (
    <CreditsMeter
      used={used}
      limit={limit}
      label={`${formatCredits(used)} / ${formatCredits(limit)} today`}
      defaultOpen={defaultUsageOpen}
    >
      <DailyCredits
        used={used}
        limit={limit}
        resetLabel={`new credits at ${resetTime}, ${timeLeft(left)}`}
        rates={rates}
      />
    </CreditsMeter>
  )

  const shown: QuotaMessage[] = [
    ...messages,
    ...sent,
    ...(outgoing ? [{ id: "outgoing", from: "user" as const, text: outgoing }] : []),
  ]

  return (
    <>
      <QuotaChat
        assistantName={assistantName}
        avatar={avatar}
        className={className}
        messages={shown}
        pending={outgoing !== null}
        onFeedback={onFeedback}
        meter={meter}
        footer={
          open ? (
            <>
              <QuotaComposer
                value={text}
                onValueChange={setText}
                onSubmit={(message) => void send(message)}
                pending={outgoing !== null}
                placeholder={`Ask ${assistantName}…`}
                footnote={`${assistantName} can make mistakes. Check important info.`}
              />
              <ErrorText error={sending.error} />
            </>
          ) : (
            <div role="status" className="bg-muted/50 grid gap-3 rounded-lg border p-3">
              <div className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 [&_svg]:size-4">
                  <HourglassIcon />
                </span>
                <div className="grid gap-0.5">
                  <p className="m-0 text-sm font-semibold">
                    You&apos;ve used today&apos;s {formatCredits(limit)} credits
                  </p>
                  <p className="text-muted-foreground m-0 text-[13px]">{resetLine}</p>
                </div>
              </div>
              {draft && (
                <p className="bg-background text-muted-foreground m-0 flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px] [&_svg]:size-3.5 [&_svg]:shrink-0">
                  <PencilIcon />
                  <span className="min-w-0 truncate">Draft kept: “{draft}”</span>
                </p>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                <Button type="button" variant="outline" onClick={() => setView("buy")}>
                  Buy {formatCredits(pack.credits)} credits · ${pack.price}
                </Button>
                <Button type="button" onClick={() => setView("upgrade")}>
                  Upgrade to {plan.name}
                </Button>
              </div>
            </div>
          )
        }
      />

      <BuyPackDialog
        open={view === "buy"}
        onOpenChange={(next) => setView(next ? "buy" : "limit")}
        pack={pack}
        description={`Used after your ${formatCredits(limit)} daily credits.`}
        card={card}
        onPay={onBuy}
        onPaid={() => setView("bought")}
      />
      <ResultDialog
        open={view === "bought"}
        onOpenChange={(next) => setView(next ? "bought" : "unlocked")}
        art={<QuotaCreditsAddedTonalArt />}
        title={`${formatCredits(pack.credits)} credits added`}
        description={`You have ${formatCredits(pack.credits)} credits and ${assistantName} is back on.${purchasedExpireOn ? ` They expire ${purchasedExpireOn}.` : ""}`}
        actionLabel="Back to chat"
        onAction={() => setView("unlocked")}
      />
      <UpgradeDialog
        open={view === "upgrade"}
        onOpenChange={(next) => setView(next ? "upgrade" : "limit")}
        art={<ProUpgradeTonalArt />}
        title={`Upgrade ${workspaceName} to ${plan.name}?`}
        description={plan.description}
        perks={plan.perks}
        confirmLabel={`Upgrade to ${plan.name}`}
        onConfirm={onUpgrade}
        onUpgraded={() => setView("upgraded")}
      />
      <ResultDialog
        open={view === "upgraded"}
        onOpenChange={(next) => setView(next ? "upgraded" : "unlocked")}
        art={<PlanStepUpTonalArt />}
        title={`You're on ${plan.name}`}
        description={`${workspaceName.charAt(0).toUpperCase()}${workspaceName.slice(1)} now has ${plan.credits}. ${assistantName} is back on.`}
        actionLabel="Start chatting"
        onAction={() => setView("unlocked")}
      />
    </>
  )
}
