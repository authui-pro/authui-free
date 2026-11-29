"use client"

import { useId, useState, useSyncExternalStore, type ReactNode } from "react"
import { MonitorSmartphoneIcon, MoveIcon, ContrastIcon, UnderlineIcon, EyeIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { SaveActions, SaveStatus, SettingRow, SettingsCard } from "../prefs-kit/settings-card"
import { useSettingsDraft, type SaveResult } from "../prefs-kit/use-settings-draft"

import { MatchDeviceDialog, type DeviceAsks } from "./match-device-dialog"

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
  /** Told which device settings were applied from the dialog (they are saved with `onSave`). */
  onApplyDevice?: (value: AccessibilitySettings) => void
  /** "Not now" in the dialog. */
  onDismissDevice?: () => void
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

/** "Your device asks for this" under a setting the device's preferences ask for. */
function DeviceHint() {
  return (
    <Badge variant="secondary" className="mt-1 w-fit gap-1 [&_svg]:size-3">
      <MonitorSmartphoneIcon />
      Your device asks for this
    </Badge>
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
  // Asks once: when the device wants what the account has off.
  const [deviceClosed, setDeviceClosed] = useState(false)
  const deviceAsks = {
    reduceMotion: asksMotion && !form.saved.reduceMotion,
    highContrast: asksContrast && !form.saved.highContrast,
  }
  const deviceOpen = !deviceClosed && (deviceAsks.reduceMotion || deviceAsks.highContrast)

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

  const dialog = (
    <MatchDeviceDialog
      open={deviceOpen}
      onOpenChange={(open) => setDeviceClosed(!open)}
      asks={deviceAsks}
      onDismiss={props.onDismissDevice}
      onApply={async (apply: Partial<DeviceAsks>) => {
        const next = { ...v, ...apply }
        await form.saveValue(next)
        props.onApplyDevice?.(next)
      }}
    />
  )

  return (
    <SettingsCard
      titleId={`${id}-title`}
      title={title}
      description={description}
      footer={footer}
      className="max-w-2xl"
    >
      <div className="divide-y border-t">
        {switches.map((row) => (
          <SettingRow
            key={row.key}
            label={row.label}
            htmlFor={`${id}-${row.key}`}
            description={
              <>
                {row.note}
                {row.asked && (
                  <>
                    <br />
                    <DeviceHint />
                  </>
                )}
              </>
            }
          >
            <Switch
              id={`${id}-${row.key}`}
              checked={v[row.key]}
              onCheckedChange={(checked) => set({ [row.key]: checked })}
              disabled={disabled}
            />
          </SettingRow>
        ))}
        <div className="grid gap-4 px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="grid gap-1">
              <p id={`${id}-size`} className="text-sm leading-none font-medium">
                Text size
              </p>
              <p className="text-muted-foreground text-sm">
                Scales all text. Layout stays the same.
              </p>
            </div>
            <span className="bg-muted rounded-md px-1.5 py-0.5 font-mono text-xs">
              {percent(scales[step] ?? 1)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="text-muted-foreground text-xs">
              A
            </span>
            <Slider
              aria-labelledby={`${id}-size`}
              aria-valuetext={percent(scales[step] ?? 1)}
              value={[step]}
              min={0}
              max={scales.length - 1}
              step={1}
              disabled={disabled}
              onValueChange={(value) => {
                const index = typeof value === "number" ? value : (value[0] ?? 1)
                set({ textScale: scales[index] ?? 1 })
              }}
            />
            <span aria-hidden="true" className="text-muted-foreground text-lg">
              A
            </span>
          </div>
          <div
            aria-hidden="true"
            className="text-muted-foreground flex justify-between px-4 text-xs"
          >
            {scales.map((scale, index) => (
              <span key={scale} className={cn(index === step && "text-foreground font-medium")}>
                {percent(scale)}
              </span>
            ))}
          </div>
        </div>
        <div className="px-6 py-4">{preview}</div>
      </div>
      {dialog}
    </SettingsCard>
  )
}
