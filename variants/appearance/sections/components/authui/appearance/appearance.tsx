"use client"

import { useEffect, useId } from "react"

import { CircleCheckIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"

import { DensityInkRowsArt } from "../illustrations/density-ink-rows-art"
import { ThemeInkCardsArt } from "../illustrations/theme-ink-cards-art"
import { SaveActions, SaveStatus, SettingsCard } from "../prefs-kit/settings-card"
import { Swatches } from "../prefs-kit/swatches"
import { useSettingsDraft, type SaveResult } from "../prefs-kit/use-settings-draft"

import {
  accentColor,
  DEFAULT_ACCENTS,
  DENSITIES,
  THEMES,
  type AccentChoice,
  type Density,
  type Radius,
  type ThemeChoice,
} from "./appearance-options"

// Copyright (c) 2026 AuthUI · appearance 1.0.0 · MIT License · https://authui.pro/license
export type { AccentChoice, Density, Radius, ThemeChoice } from "./appearance-options"

/** How the app looks for this account. */
export interface AppearanceSettings {
  theme: ThemeChoice
  /** A listed accent's value, or a hex colour ("#7C3AED"). */
  accent: string
  density: Density
  radius: Radius
}

export interface AppearanceProps {
  value: AppearanceSettings
  /** The accents to offer (default: neutral, blue, violet, green, orange, rose). */
  accents?: readonly AccentChoice[]
  loading?: boolean
  disabled?: boolean
  /**
   * Saves to your backend or to local storage (with better-auth: `updateUser` with your own user
   * fields). Return `{ error }` (or throw) to keep the changes and show the message.
   */
  onSave: (value: AppearanceSettings) => Promise<SaveResult> | SaveResult
  /** Applies a look before it is saved (e.g. next-themes `setTheme`); called on every change. */
  onPreview?: (value: AppearanceSettings) => void
  title?: string
  description?: string
}

/** WCAG contrast of two `#rrggbb` colours (1–21). */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, b2] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b2 ?? 0)
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05)
}

const HEX = /^#[0-9a-f]{6}$/i

/**
 * Why a custom colour can't be used, or null: a full hex, readable as text on a light page (4.5:1
 * on white) and as a control on a dark one (3:1 on near-black).
 */
function accentProblem(value: string): string | null {
  if (!HEX.test(value)) return "Enter a colour as #RRGGBB."
  if (contrast(value, "#ffffff") < 4.5) return "Too light to read on light backgrounds."
  if (contrast(value, "#0a0a0a") < 3) return "Too dark to see on dark backgrounds."
  return null
}

/**
 * Appearance settings: theme
 * , accent colour
 * , density
 * . Values come in as props, are tried with `onPreview` and kept with `onSave`.
 */
export function Appearance({
  title = "Appearance",
  description = "How the app looks for you. Saved to your account.",
  ...props
}: AppearanceProps) {
  const id = useId()
  const accents = props.accents ?? DEFAULT_ACCENTS
  const form = useSettingsDraft(props.value, {
    auto: false,
    onSave: props.onSave,
  })
  const v = form.draft
  const disabled = props.disabled === true || form.pending
  const set = (patch: Partial<AppearanceSettings>) => form.update(patch)
  const { onPreview } = props
  useEffect(() => onPreview?.(v), [onPreview, v])
  const custom = !accents.some((accent) => accent.value === v.accent)
  const problem = custom ? accentProblem(v.accent) : null
  const themes = THEMES
  if (props.loading)
    return (
      <SettingsCard titleId={`${id}-title`} title={title} description={description}>
        <div className="grid gap-4 border-t p-6" aria-busy="true">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-24 w-full" />
        </div>
      </SettingsCard>
    )

  const status = (
    <SaveStatus
      state={form.state}
      error={form.error}
      dirtyLabel="You have unsaved changes"
    />
  )
  const actions = (
    <SaveActions
      auto={false}
      state={form.state}
      dirty={form.dirty}
      onCancel={form.cancel}
      onSave={() => void form.save()}
      cancelLabel="Reset"
      blocked={problem ?? undefined}
    />
  )

  const accentField = (
    <Swatches
      name={`${id}-accent`}
      aria-labelledby={`${id}-accent`}
      value={v.accent}
      accents={accents}
      onValueChange={(accent) => set({ accent })}
      disabled={disabled}
    />
  )
  const customField = (
    <div className="grid gap-2">
      <label htmlFor={`${id}-hex`} className="text-sm font-medium">
        Custom color
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-36">
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 rounded-sm ring-1 ring-black/10"
            style={{ backgroundColor: HEX.test(v.accent) ? v.accent : "transparent" }}
          />
          <Input
            id={`${id}-hex`}
            value={custom ? v.accent : accentColor(v.accent, accents).toUpperCase()}
            onChange={(event) => set({ accent: event.target.value.trim() })}
            maxLength={7}
            spellCheck={false}
            aria-invalid={problem !== null}
            aria-describedby={`${id}-hex-note`}
            disabled={disabled}
            className="pl-8 font-mono uppercase"
          />
        </div>
        <p
          id={`${id}-hex-note`}
          className={
            problem
              ? "text-destructive text-sm"
              : "text-muted-foreground flex items-center gap-1.5 text-sm [&_svg]:size-4 [&_svg]:text-emerald-600"
          }
        >
          {problem ?? (
            <>
              <CircleCheckIcon />
              Readable on light and dark
            </>
          )}
        </p>
      </div>
    </div>
  )
  return (
    <section aria-labelledby={`${id}-title`} className="grid w-full max-w-3xl gap-4">
      <header className="grid gap-1">
        <h2 id={`${id}-title`} className="text-lg font-semibold">
          {title}
        </h2>
        <p className="text-muted-foreground text-sm">{description}</p>
      </header>
      <SettingsCard
        titleId={`${id}-theme`}
        title="Theme"
        description="Choose a theme, or let your device decide."
      >
        <RadioGroup
          aria-labelledby={`${id}-theme`}
          value={v.theme}
          onValueChange={(theme) =>
            set({ theme: THEMES.find((t) => t.value === theme)?.value ?? "system" })
          }
          disabled={disabled}
          className="grid gap-3 px-6 pb-6 sm:grid-cols-3"
        >
          {themes.map((theme) => (
            <label
              key={theme.value}
              htmlFor={`${id}-theme-${theme.value}`}
              className="has-data-checked:border-primary grid cursor-pointer justify-items-center gap-3 rounded-lg border p-3"
            >
              <ThemeInkCardsArt theme={theme.value} />
              <span className="flex items-center gap-2 text-sm font-medium">
                <RadioGroupItem id={`${id}-theme-${theme.value}`} value={theme.value} />
                {theme.label}
              </span>
            </label>
          ))}
        </RadioGroup>
      </SettingsCard>
      <SettingsCard
        titleId={`${id}-density`}
        title="Density"
        description="Space between rows in lists and tables."
      >
        <RadioGroup
          aria-labelledby={`${id}-density`}
          value={v.density}
          onValueChange={(density) =>
            set({ density: density === "compact" ? "compact" : "comfortable" })
          }
          disabled={disabled}
          className="grid gap-3 px-6 pb-6 sm:grid-cols-2"
        >
          {DENSITIES.map((d) => (
            <label
              key={d.value}
              htmlFor={`${id}-density-${d.value}`}
              className="has-data-checked:border-primary grid cursor-pointer gap-3 rounded-lg border p-4"
            >
              <span className="flex items-start gap-3">
                <RadioGroupItem
                  id={`${id}-density-${d.value}`}
                  value={d.value}
                  className="mt-0.5"
                />
                <span className="grid gap-0.5">
                  <span className="text-sm font-medium">{d.label}</span>
                  <span className="text-muted-foreground text-xs">{d.note}</span>
                </span>
              </span>
              <DensityInkRowsArt density={d.value} />
            </label>
          ))}
        </RadioGroup>
      </SettingsCard>
      <SettingsCard
        titleId={`${id}-accent`}
        title="Accent color"
        description="Buttons, links and focus rings."
      >
        <div className="grid gap-4 px-6 pb-6">
          {accentField}
          {customField}
        </div>
      </SettingsCard>
      {form.state !== "idle" && (
        <div className="bg-card sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-lg">
          {status}
          {actions}
        </div>
      )}
    </section>
  )
}
