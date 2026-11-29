"use client"

import { useId, useSyncExternalStore, type ReactNode } from "react"
import { MoveIcon, ContrastIcon, UnderlineIcon, EyeIcon, MinusIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { TextSizePencilArt } from "../illustrations/text-size-pencil-art"
import { SaveActions, SaveStatus, SettingsCard } from "../prefs-kit/settings-card"
import { useSettingsDraft, type SaveResult } from "../prefs-kit/use-settings-draft"

// Copyright (c) 2026 AuthUI · accessibility 1.0.0 · MIT License · https://authui.pro/license

/** The account's accessibility settings. */
export interface AccessibilitySettings {
  /** Text size as a factor of the default (1 = 100%). */
  textScale: number
  reduceMotion: boolean
  highContrast: boolean
  underlineLinks: boolean
}

export interface AccessibilityProps {
  value: AccessibilitySettings
  /** The steps of the text size scale (default 87.5%, 100%, 112.5%, 125%, 150%). */
  textScales?: readonly number[]
  loading?: boolean
  disabled?: boolean
  /**
   * Saves to your backend or local storage; apply the values in your app (a class or CSS
   * variables on `<html>`). Return `{ error }` (or throw) to keep the changes and show the message.
   */
  onSave: (value: AccessibilitySettings) => Promise<SaveResult> | SaveResult
  title?: string
  description?: string
  /** The preview's sentence and link. */
  sample?: { before: string; link: string; after: string }
}

const DEFAULTS: AccessibilitySettings = {
  textScale: 1,
  reduceMotion: false,
  highContrast: false,
  underlineLinks: false,
}
const SCALES = [0.875, 1, 1.125, 1.25, 1.5]
const percent = (scale: number) => `${String(Math.round(scale * 100))}%`
const SAMPLE = {
  before: "Your invoice for November is ready.",
  link: "View invoice",
  after: "or find it later in Billing.",
}

/** Whether a media query matches (false on the server). */
function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/**
 * Accessibility settings: text size, reduced motion, high contrast and underlined links, with a
 * live sample. Values come in as props and go out through `onSave`; apply them in your app.
 */
export function Accessibility({
  title = "Accessibility",
  description = "Adjust motion, contrast and text so the app is easier to use.",
  ...props
}: AccessibilityProps) {
  const id = useId()
  const form = useSettingsDraft(props.value, {
    auto: false,
    onSave: props.onSave,
  })
  const v = form.draft
  const disabled = props.disabled === true || form.pending
  const set = (patch: Partial<AccessibilitySettings>) => form.update(patch)
  const scales = props.textScales ?? SCALES
  // The nearest step to the saved scale.
  const step = scales.reduce(
    (best, scale, index) =>
      Math.abs(scale - v.textScale) < Math.abs((scales[best] ?? 1) - v.textScale) ? index : best,
    0,
  )
  const asksMotion = useMedia("(prefers-reduced-motion: reduce)")
  const asksContrast = useMedia("(prefers-contrast: more)")
  if (props.loading)
    return (
      <SettingsCard titleId={`${id}-title`} title={title} description={description}>
        <div className="grid gap-5 border-t p-6" aria-busy="true">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center justify-between gap-6">
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-56" />
              </div>
              <Skeleton className="h-5 w-9 rounded-full" />
            </div>
          ))}
        </div>
      </SettingsCard>
    )

  const switches: {
    key: "reduceMotion" | "highContrast" | "underlineLinks"
    label: string
    note: string
    icon: ReactNode
    asked: boolean
  }[] = [
    {
      key: "reduceMotion",
      label: "Reduce motion",
      note: "Turn off animations and auto-playing previews.",
      icon: (
        <MoveIcon />
      ),
      asked: asksMotion,
    },
    {
      key: "highContrast",
      label: "High contrast",
      note: "Stronger borders and darker text.",
      icon: (
        <ContrastIcon />
      ),
      asked: asksContrast,
    },
    {
      key: "underlineLinks",
      label: "Underline links",
      note: "Show links underlined everywhere, not only on hover.",
      icon: (
        <UnderlineIcon />
      ),
      asked: false,
    },
  ]

  const sample = props.sample ?? SAMPLE
  const preview = (
    <div aria-live="polite" className="bg-muted/40 grid gap-1.5 rounded-lg border p-3">
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs [&_svg]:size-3.5">
        <EyeIcon />
        Preview
      </span>
      <p
        className={cn(v.highContrast ? "text-foreground font-medium" : "text-foreground/85")}
        style={{ fontSize: `${String(14 * v.textScale)}px`, lineHeight: 1.5 }}
      >
        {sample.before}{" "}
        <a
          href="#preview"
          onClick={(event) => event.preventDefault()}
          className={cn(
            "font-medium",
            v.underlineLinks ? "underline underline-offset-4" : "hover:underline",
            v.highContrast ? "text-foreground" : "text-primary",
          )}
        >
          {sample.link}
        </a>{" "}
        {sample.after}
      </p>
    </div>
  )

  const footer = (
    <>
      <SaveStatus state={form.state} error={form.error} />
      <SaveActions
        auto={false}
        state={form.state}
        dirty={form.dirty}
        onCancel={form.cancel}
        onSave={() => void form.save()}
        reset={{
          label: "Reset to defaults",
          onClick: () => form.change(DEFAULTS),
          disabled: JSON.stringify(v) === JSON.stringify(DEFAULTS),
        }}
      />
    </>
  )

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground w-full max-w-md overflow-hidden rounded-xl border shadow-sm"
    >
      <div className="grid gap-4 p-6">
        <TextSizePencilArt className="text-foreground/80 justify-self-center" />
        <header className="grid gap-1 text-center">
          <h2 id={`${id}-title`} className="text-lg font-semibold">
            Text size
          </h2>
          <p className="text-muted-foreground text-sm">
            Make text bigger or smaller across the app.
          </p>
        </header>
        <p
          id={`${id}-value`}
          aria-live="polite"
          className="text-center text-3xl font-semibold tabular-nums"
        >
          {percent(scales[step] ?? 1)}
        </p>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Smaller text"
            disabled={disabled || step === 0}
            onClick={() => set({ textScale: scales[step - 1] ?? v.textScale })}
          >
            <MinusIcon />
          </Button>
          <div aria-hidden="true" className="flex flex-1 gap-1.5">
            {scales.map((scale, index) => (
              <span
                key={scale}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  index <= step ? "bg-foreground" : "bg-muted",
                )}
              />
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Larger text"
            disabled={disabled || step === scales.length - 1}
            onClick={() => set({ textScale: scales[step + 1] ?? v.textScale })}
          >
            <PlusIcon />
          </Button>
        </div>
        {preview}
        {switches.length > 0 && (
          <div className="divide-y rounded-lg border">
            {switches.map((row) => (
              <div key={row.key} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <label
                  htmlFor={`${id}-${row.key}`}
                  className="flex items-center gap-2 text-sm [&_svg]:size-4"
                >
                  <span className="text-muted-foreground">{row.icon}</span>
                  {row.label}
                  {row.asked && <span className="sr-only">(your device asks for this)</span>}
                </label>
                <Switch
                  id={`${id}-${row.key}`}
                  checked={v[row.key]}
                  onCheckedChange={(checked) => set({ [row.key]: checked })}
                  disabled={disabled}
                />
              </div>
            ))}
          </div>
        )}
      </div>
      <footer className="bg-muted/30 flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
        {footer}
      </footer>
    </section>
  )
}
