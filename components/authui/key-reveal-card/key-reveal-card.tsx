"use client"

import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { KeySafeInkArt } from "../illustrations/key-safe-ink-art"
import { linearSteps, Stepper } from "../api-kit/stepper"
import type { CreatedApiKey } from "../api-kit/types"
import {
  RevealKeyBody,
} from "../api-keys-kit/reveal-once"

// Copyright (c) 2026 AuthUI · key-reveal-card 1.0.0 · MIT License · https://authui.pro/license
export interface KeyRevealCardProps {
  /** The new key, the only time its `secret` exists. */
  apiKey: CreatedApiKey
  /** The button under the key ("Go to API keys"); drop the key from your state here. */
  onDone: () => void
  doneLabel?: string
  title?: string
  description?: ReactNode
  /** Where this is in a setup: `{ step: 3, total: 3, label: "Copy key" }`. */
  step?: { step: number; total: number; label: string }
  /** The environment variable of the .env line and file. */
  envVar?: string
  /** "I've saved my key" ticked at first. */
  defaultSaved?: boolean
  /** BCP 47 locale, default "en-US". */
  locale?: string
  className?: string
}

/** Labels for the stepper: only the current step is named, the others stay "Step n". */
function stepLabels(step: { step: number; total: number; label: string }) {
  return Array.from({ length: step.total }, (_, index) =>
    index === step.step - 1 ? step.label : `Step ${String(index + 1)}`,
  )
}

/**
 * A new API key as the last step of a setup: the key in groups for reading, Copy key (and
 * Download .env), its mode, access and expiry, and "I've saved my key" before the way out. The
 * full key exists only on this screen.
 */
export function KeyRevealCard({
  apiKey,
  step,
  locale = "en-US",
  className,
  ...props
}: KeyRevealCardProps) {
  return (
    <section
      className={cn(
        "bg-card text-card-foreground grid w-full max-w-[460px] gap-4 rounded-xl border p-6 text-sm shadow-xs",
        className,
      )}
    >
      {step && (
        <Stepper
          steps={linearSteps(stepLabels(step), step.step - 1)}
          shown={step.step - 1}
          filled={step.step}
          mark
          caption="below"
        />
      )}
      <RevealKeyBody
        apiKey={apiKey}
        onDone={props.onDone}
        doneLabel={props.doneLabel}
        title={props.title}
        description={props.description}
        picture={<KeySafeInkArt className="max-w-full" />}
        download
        envVar={props.envVar}
        facts
        defaultSaved={props.defaultSaved}
        locale={locale}
      >
      </RevealKeyBody>
    </section>
  )
}
