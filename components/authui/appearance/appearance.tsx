"use client"

import { useEffect, useId, type ReactNode } from "react"

import { SunIcon, MoonIcon, MonitorIcon, EyeIcon } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"

import { Segmented } from "../prefs-kit/segmented"
import { SaveActions, SaveStatus, SettingsCard } from "../prefs-kit/settings-card"
import { Swatches } from "../prefs-kit/swatches"
import { useSettingsDraft, type SaveResult } from "../prefs-kit/use-settings-draft"

import {
  accentColor,
  DEFAULT_ACCENTS,
  DENSITIES,
  RADII,
  THEMES,
  type AccentChoice,
  type Density,
  type Radius,
  type ThemeChoice,
} from "./appearance-options"
import { AppearancePreview } from "./appearance-preview"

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

const ICONS: Record<ThemeChoice, ReactNode> = {
  light: (
    <SunIcon />
  ),
  dark: (
    <MoonIcon />
  ),
  system: (
    <MonitorIcon />
  ),
}

/**
 * Appearance settings: theme
 * , accent colour
 * , density
 * . Values come in as props, are tried with `onPreview` and kept with `onSave`.
 */
export function Appearance({
  title = "Appearance",
  description = "Try a look on the right before you save it.",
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
  return (
    <SettingsCard
      titleId={`${id}-title`}
      title={title}
      description={description}
      footer={
        <>
          {status}
          {actions}
        </>
      }
      className="max-w-3xl"
    >
      <div className="grid border-t md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="grid content-start gap-5 p-6">
          <div className="grid gap-2">
            <p id={`${id}-theme`} className="text-sm font-medium">
              Theme
            </p>
            <Segmented
              aria-labelledby={`${id}-theme`}
              value={v.theme}
              options={themes.map((theme) => ({
                value: theme.value,
                label: (
                  <>
                    {ICONS[theme.value]}
                    {theme.label}
                  </>
                ),
              }))}
              onValueChange={(theme) =>
                set({ theme: THEMES.find((t) => t.value === theme)?.value ?? "system" })
              }
              disabled={disabled}
            />
          </div>
          <div className="grid gap-2">
            <p id={`${id}-accent`} className="text-sm font-medium">
              Accent color
            </p>
            {accentField}
          </div>
          <div className="grid gap-2">
            <p id={`${id}-density`} className="text-sm font-medium">
              Density
            </p>
            <RadioGroup
              aria-labelledby={`${id}-density`}
              value={v.density}
              onValueChange={(density) =>
                set({ density: density === "compact" ? "compact" : "comfortable" })
              }
              disabled={disabled}
            >
              {DENSITIES.map((d) => (
                <label
                  key={d.value}
                  htmlFor={`${id}-density-${d.value}`}
                  className="has-data-checked:border-primary flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5"
                >
                  <RadioGroupItem id={`${id}-density-${d.value}`} value={d.value} />
                  <span className="grid gap-0.5">
                    <span className="text-sm font-medium">{d.label}</span>
                    <span className="text-muted-foreground text-xs">{d.note}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          </div>
        </div>
        <aside
          aria-label="Live preview"
          className="bg-muted/30 grid content-start gap-3 border-t p-4 md:border-t-0 md:border-l"
        >
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs [&_svg]:size-3.5">
            <EyeIcon />
            Live preview
          </span>
          <AppearancePreview
            theme={v.theme}
            accent={accentColor(v.accent, accents)}
            density={v.density}
            radius={RADII.find((r) => r.value === v.radius)?.px ?? 6}
          />
          <p className="text-muted-foreground text-xs">
            {THEMES.find((t) => t.value === v.theme)?.label} ·{" "}
            {accents.find((a) => a.value === v.accent)?.label ?? "Custom"}
            {" · "}
            {DENSITIES.find((d) => d.value === v.density)?.label}
          </p>
        </aside>
      </div>
    </SettingsCard>
  )
}
