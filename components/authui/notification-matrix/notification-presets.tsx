"use client"

import { useId, useState } from "react"

import { MailIcon, SmartphoneIcon, InboxIcon, LockIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { cn } from "@/lib/utils"

import { NotificationChannelsArt } from "../illustrations/notification-channels-art"

// Copyright (c) 2026 AuthUI · notification-presets 1.0.0 · MIT License · https://authui.pro/license

/** A way a notification reaches someone. */
export type PresetChannel = "email" | "push" | "inApp"

/** The channels shown under each preset. */
const CHANNELS: readonly PresetChannel[] = ["email", "push", "inApp"]

const LABEL: Record<PresetChannel, string> = { email: "Email", push: "Push", inApp: "In-app" }

/** A starting point for someone's notification settings. */
export interface NotificationPreset {
  id: string
  label: string
  description: string
  /** The channels this preset uses. */
  channels: readonly PresetChannel[]
}

export interface NotificationPresetsProps {
  presets: readonly NotificationPreset[]
  /** The preset picked first (default: `recommended`, else the first). */
  defaultValue?: string
  /** The preset marked "Recommended". */
  recommended?: string
  /** Saves the pick and moves on. Throw to stay (the message shows). */
  onContinue: (presetId: string) => Promise<void> | void
  /** Opens the per-event settings. */
  onCustomize: () => void
}

function ChannelIcon({ channel }: { channel: PresetChannel }) {
  if (channel === "email")
    return (
      <MailIcon className="size-3" />
    )
  if (channel === "push")
    return (
      <SmartphoneIcon className="size-3" />
    )
  return (
    <InboxIcon className="size-3" />
  )
}

/**
 * "How should we reach you?": a few notification presets to start from (onboarding or a simple
 * settings page), each with the channels it uses. Your backend applies the preset in `onContinue`.
 */
export function NotificationPresets(props: NotificationPresetsProps) {
  const id = useId()
  const [value, setValue] = useState(
    props.defaultValue ?? props.recommended ?? props.presets[0]?.id ?? "",
  )
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setPending(true)
    setError(null)
    try {
      await props.onContinue(value)
    } catch (caught) {
      setError(
        (caught instanceof Error && caught.message) || "Couldn't save your choice. Try again.",
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground w-full max-w-[30rem] rounded-xl border shadow-sm"
    >
      <div className="grid gap-4 p-6">
        <NotificationChannelsArt className="mx-auto" />
        <header className="grid gap-1.5 text-center">
          <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
            How should we reach you?
          </h2>
          <p className="text-muted-foreground text-sm">
            Start from a preset. You can fine-tune each event later.
          </p>
        </header>
        <RadioGroup
          value={value}
          onValueChange={setValue}
          aria-labelledby={`${id}-title`}
          className="grid gap-2.5"
        >
          {props.presets.map((preset) => (
            <label
              key={preset.id}
              htmlFor={`${id}-${preset.id}`}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors",
                value === preset.id && "border-foreground ring-foreground ring-1",
              )}
            >
              <RadioGroupItem value={preset.id} id={`${id}-${preset.id}`} className="mt-0.5" />
              <span className="grid flex-1 gap-1">
                <span className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                  {preset.label}
                  {preset.id === props.recommended && (
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                      Recommended
                    </Badge>
                  )}
                </span>
                <span className="text-muted-foreground text-[13px]">{preset.description}</span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {CHANNELS.map((channel) => {
                    const on = preset.channels.includes(channel)
                    return (
                      <span
                        key={channel}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                          on
                            ? "ring-border ring-1 ring-inset"
                            : "bg-muted text-muted-foreground line-through opacity-70",
                        )}
                      >
                        <ChannelIcon channel={channel} />
                        {LABEL[channel]}
                        <span className="sr-only">{on ? "(on)" : "(off)"}</span>
                      </span>
                    )
                  })}
                </span>
              </span>
            </label>
          ))}
        </RadioGroup>
        <p className="text-muted-foreground flex items-center gap-2 text-[13px]">
          <LockIcon className="size-3.5 flex-none" />
          Account emails, like receipts and sign-in links, arrive with any preset.
        </p>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
      <footer className="flex items-center justify-end gap-2 border-t px-6 py-3.5">
        <button
          type="button"
          onClick={props.onCustomize}
          className="focus-visible:ring-ring/50 mr-auto rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px]"
        >
          Customize per event
        </button>
        <Button type="button" disabled={pending || !value} onClick={() => void submit()}>
          {pending ? "Saving…" : "Continue"}
        </Button>
      </footer>
    </section>
  )
}
