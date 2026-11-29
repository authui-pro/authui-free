"use client"

import { useId, useState } from "react"

import { CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { BetaInviteSceneArt } from "../illustrations/beta-invite-scene-art"
import { WaitlistQueueSceneArt } from "../illustrations/waitlist-queue-scene-art"
import { BETA_PROMISE } from "./beta"
import { formatCount } from "./beta"
import { teamOf } from "./beta"
import { BetaLink } from "./beta-popovers"
import { BetaDetailsPopover } from "./beta-popovers"
import { BetaTermsPopover } from "./beta-popovers"

// Copyright (c) 2026 AuthUI · ai-beta-access 1.0.0 · MIT License · https://authui.pro/license

/** Before joining, or on the list. */
export type BetaAccessView = "form" | "joined"

/** What a person sends with "Join waitlist". */
export interface JoinWaitlistDetails {
  /** Email them when access opens. */
  notify: boolean
}

export interface AiBetaAccessProps {
  /** The beta feature: "Agents" → "Try Agents early". */
  featureName?: string
  /** The sentence under the title. */
  description?: string
  /** What the beta adds (three short lines read best). */
  features?: readonly string[]
  /** Teams on the waitlist now. */
  waiting: number
  /** The spot the person gets on joining ("Your spot is #1,381"). */
  spot: number
  /** Where the "access opens" email goes. */
  email: string
  /** Puts the person's team on the waitlist. Return an `AiError` (or throw) to stay on the form. */
  onJoin: (details: JoinWaitlistDetails) => AiResult
  /** Closes the card after joining (Done). Without it, no Done button. */
  onDone?: () => void
  /** Before joining, or on the list (controlled); leave out to let the block keep it. */
  view?: BetaAccessView
  defaultView?: BetaAccessView
  onViewChange?: (view: BetaAccessView) => void
  /** Your product's name, for "Feedback goes to the Example App team." */
  appName?: string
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

const FEATURES = ["Runs tasks across your tools", BETA_PROMISE, "Uses your knowledge sources"]

/**
 * A "Try <feature> early" card for an AI beta: a product scene with a "Beta invite" ticket, a
 * Beta label
 * , what the beta adds
 * , "Email me when access opens"
 * , a beta-terms checkbox that unlocks Join waitlist
 * . After joining, the card shows the person's spot in line with a queue scene.
 */
export function AiBetaAccess({
  featureName = "Agents",
  description = `${featureName} let Assistant run multi-step tasks for your team. We're opening access in small groups.`,
  features = FEATURES,
  waiting,
  spot,
  email,
  onJoin,
  onDone,
  view: viewProp,
  defaultView = "form",
  onViewChange,
  appName,
  className,
}: AiBetaAccessProps) {
  const id = useId()
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [notify, setNotify] = useState(true)
  const [agreed, setAgreed] = useState(false)
  const join = useAiAction()

  async function joinWaitlist() {
    const details = { notify }
    if (await join.run(() => onJoin(details))) setView("joined")
  }

  const note = `Runs use the same credits per message as chat. Feedback goes to ${teamOf(appName)}.`

  if (view === "joined") {
    return (
      <Card className={`w-full max-w-[27.5rem] gap-0 p-0 ${className ?? ""}`}>
        <div role="status" className="grid justify-items-center gap-2 p-6 text-center">
          <div className="bg-muted/50 mb-2 grid w-full place-items-center rounded-lg px-6 py-4">
            <WaitlistQueueSceneArt />
          </div>
          <h3 className="m-0 text-base font-semibold">You&apos;re on the {featureName} waitlist</h3>
          <p className="text-muted-foreground m-0 max-w-[25rem] text-sm text-balance">
            {`Your spot is #${formatCount(spot)}.`}
            {notify
              ? ` We'll email ${email} when it's your turn.`
              : " We'll let you know when it's your turn."}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <BetaDetailsPopover featureName={featureName} note={note}>
              <Button type="button" variant="outline">
                What&apos;s in the beta
              </Button>
            </BetaDetailsPopover>
            {onDone && (
              <Button type="button" onClick={onDone}>
                Done
              </Button>
            )}
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className={`w-full max-w-[27.5rem] gap-0 overflow-hidden p-0 ${className ?? ""}`}>
      <div className="bg-muted/50 grid place-items-center overflow-hidden border-b pt-4">
        <BetaInviteSceneArt />
      </div>
      <div className="grid gap-4 p-6">
        <div className="grid justify-items-start gap-1.5">
          <span className="inline-flex h-[22px] items-center rounded-full bg-violet-100 px-2 text-xs font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
            Beta
          </span>
          <h3 className="m-0 text-lg font-semibold">Try {featureName} early</h3>
          <p className="text-muted-foreground m-0 text-sm">{description}</p>
        </div>
        <ul className="m-0 grid list-none gap-2 p-0 text-sm">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <span className="mt-0.5 text-emerald-700 dark:text-emerald-400 [&_svg]:size-4">
                <CheckIcon />
              </span>
              {feature}
            </li>
          ))}
        </ul>
        <div className="flex items-start gap-2">
          <Checkbox
            id={`${id}-notify`}
            className="mt-0.5"
            checked={notify}
            onCheckedChange={(checked) => setNotify(checked === true)}
          />
          <Label
            htmlFor={`${id}-notify`}
            className="text-muted-foreground block text-[13px] font-normal"
          >
            Email <span className="text-foreground font-medium">{email}</span> when access opens
          </Label>
        </div>
        <div className="flex items-start gap-2">
          <Checkbox
            id={`${id}-terms`}
            aria-labelledby={`${id}-terms-label`}
            className="mt-0.5"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked === true)}
          />
          <p id={`${id}-terms-label`} className="text-muted-foreground m-0 text-[13px]">
            I agree to the{" "}
            <BetaTermsPopover>
              <BetaLink>beta terms</BetaLink>
            </BetaTermsPopover>
            . Beta features may change. Assistant can make mistakes.
          </p>
        </div>
        <ErrorText error={join.error} />
        <Button
          type="button"
          className="w-full"
          disabled={!agreed || join.pending}
          onClick={() => void joinWaitlist()}
        >
          Join waitlist
        </Button>
        <div className="text-muted-foreground flex items-center justify-between gap-3 text-[13px]">
          <span>{formatCount(waiting)} teams waiting</span>
          <BetaDetailsPopover featureName={featureName} note={note}>
            <BetaLink>What&apos;s in the beta</BetaLink>
          </BetaDetailsPopover>
        </div>
      </div>
    </Card>
  )
}
