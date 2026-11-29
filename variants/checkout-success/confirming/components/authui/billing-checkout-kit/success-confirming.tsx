import { LoaderCircleIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { StepMark } from "./checkout-parts"

// Copyright (c) 2026 AuthUI · shared file aa9c2a83 · MIT License · https://authui.pro/license

/**
 * "Confirming your payment": the bank approved it and your backend is still activating the plan.
 * Says not to pay again; shows approved → activating → receipt.
 */
export function SuccessConfirming({
  amount,
  email,
  steps,
  onContinue,
  continueLabel,
  supportHref,
}: {
  amount: string
  email: string
  steps: readonly { title: string; detail: string }[]
  onContinue?: () => void
  continueLabel: string
  supportHref?: string
}) {
  return (
    <div className="grid gap-5" role="status">
      <div className="grid justify-items-center gap-2 text-center">
        <span className="bg-muted grid size-11 place-items-center rounded-full border [&_svg]:size-5">
          <LoaderCircleIcon className="animate-spin motion-reduce:animate-none" />
        </span>
        <h2 className="text-lg font-semibold">Confirming your payment</h2>
        <p className="text-muted-foreground text-sm text-balance">
          Your bank approved <span className="text-foreground font-medium">{amount}</span> and
          we&apos;re finishing up. This usually takes under a minute. You can close this page,
          we&apos;ll email {email} when it&apos;s done.
        </p>
      </div>
      <ol className="divide-y rounded-lg border">
        {steps.map((step, index) => (
          <li key={step.title} className="flex items-center gap-3 px-3 py-2.5">
            <StepMark
              step={index + 1}
              state={index === 0 ? "done" : index === 1 ? "current" : "upcoming"}
            />
            <div className="grid gap-0.5 text-sm">
              <span className={index > 1 ? "text-muted-foreground" : "font-medium"}>
                {step.title}
              </span>
              <span className="text-muted-foreground text-xs tabular-nums">{step.detail}</span>
            </div>
          </li>
        ))}
      </ol>
      {onContinue && (
        <Button type="button" variant="outline" className="w-full" onClick={onContinue}>
          {continueLabel}
        </Button>
      )}
      <p className="text-muted-foreground text-center text-xs">
        Don&apos;t pay again. If this takes longer than 10 minutes,{" "}
        {supportHref ? (
          <a href={supportHref} className="text-foreground underline underline-offset-4">
            contact support
          </a>
        ) : (
          "contact support"
        )}
        .
      </p>
    </div>
  )
}
