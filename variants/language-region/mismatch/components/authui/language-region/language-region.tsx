"use client"

import { useId, useState, useSyncExternalStore } from "react"

import { GlobeIcon, LocateFixedIcon, LanguagesIcon, CalendarIcon, EyeIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { RegionEmptyInkArt } from "../illustrations/region-empty-ink-art"
import { ChoiceSelect } from "../prefs-kit/choice-select"
import { Segmented } from "../prefs-kit/segmented"
import { SaveActions, SaveStatus, SettingRow, SettingsCard } from "../prefs-kit/settings-card"
import { useSettingsDraft, type SaveResult } from "../prefs-kit/use-settings-draft"

import {
  allTimeZones,
  browserTimeZone,
  DATE_FORMATS,
  formatDate,
  formatLongDate,
  formatTime,
  WEEK_STARTS,
  zoneAbbreviation,
  zoneLabel,
  type DateFormat,
  type HourCycle,
  type WeekStart,
} from "./region-format"
import { TimeZoneMismatchDialog, type TimeZoneChoice } from "./time-zone-mismatch-dialog"

// Copyright (c) 2026 AuthUI · language-region 1.0.0 · MIT License · https://authui.pro/license

export type { DateFormat, HourCycle, WeekStart } from "./region-format"

/** The account's language and region settings. `null` = not chosen yet. */
export interface RegionSettings {
  /** A BCP 47 tag, e.g. "en-GB". */
  locale: string | null
  /** An IANA zone, e.g. "Europe/Berlin". */
  timeZone: string | null
  /** Follow the device's zone instead of `timeZone`. */
  autoTimeZone: boolean
  dateFormat: DateFormat
  hourCycle: HourCycle
  weekStart: WeekStart
}

/** A language the app speaks: its tag, English name and own name ("Deutsch"). */
export interface Language {
  value: string
  label: string
  nativeLabel?: string
}

export interface LanguageRegionProps {
  value: RegionSettings
  languages: readonly Language[]
  /** IANA zones to offer (default: every zone this browser knows). */
  timeZones?: readonly string[]
  /** The device's zone (default: this browser's). */
  detectedTimeZone?: string
  /** The moment the preview shows (default: now). */
  now?: Date
  loading?: boolean
  disabled?: boolean
  /**
   * Saves to your backend (e.g. better-auth `updateUser` with your own user fields). Return
   * `{ error }` (or throw) to keep the changes and show the message.
   */
  onSave: (value: RegionSettings) => Promise<SaveResult> | SaveResult
  /** The choice in the time zone mismatch dialog (save it like `onSave`). */
  onTimeZoneChoice?: (choice: TimeZoneChoice) => Promise<SaveResult> | SaveResult
  /** "Not now" in that dialog. */
  onDismissMismatch?: () => void
  title?: string
  description?: string
}

const noSubscribe = () => () => undefined

const GLOBE = (
  <GlobeIcon />
)

/** Fills the settings' gaps with what is used meanwhile (browser language, its zone). */
function withFallbacks(value: RegionSettings, languages: readonly Language[], zone: string) {
  return {
    ...value,
    locale: value.locale ?? languages[0]?.value ?? "en",
    timeZone: value.timeZone ?? zone,
  }
}

/**
 * Language & region settings: the language, time zone and how dates and times are written, with
 * a live preview. Values come in as props and go out through `onSave`; nothing is stored here.
 */
export function LanguageRegion({
  title = "Language & region",
  description = "Choose how dates, times and text are shown to you.",
  ...props
}: LanguageRegionProps) {
  const id = useId()
  // The browser's zone; UTC on the server and while hydrating, so both renders match.
  const browserZone = useSyncExternalStore(noSubscribe, browserTimeZone, () => "UTC")
  const deviceZone = props.detectedTimeZone ?? browserZone

  const form = useSettingsDraft(props.value, {
    auto: false,
    onSave: props.onSave,
  })
  const missing = form.saved.locale === null || form.saved.timeZone === null
  const [manual, setManual] = useState(false)
  const v = withFallbacks(form.draft, props.languages, deviceZone)
  const zone = v.autoTimeZone ? deviceZone : v.timeZone
  const now = props.now ?? new Date()
  const disabled = props.disabled === true || form.pending
  const listed = props.timeZones ?? allTimeZones()
  const zoneChoices = (listed.includes(v.timeZone) ? listed : [v.timeZone, ...listed]).map(
    (tz) => ({ value: tz, label: zoneLabel(tz) }),
  )
  const set = (patch: Partial<RegionSettings>) => form.update({ ...v, ...patch })

  // Asks once: when the device's zone isn't the account's and the account doesn't follow it.
  const [mismatchClosed, setMismatchClosed] = useState(false)
  const mismatchOpen =
    !mismatchClosed &&
    form.saved.timeZone !== null &&
    !form.saved.autoTimeZone &&
    form.saved.timeZone !== deviceZone
  const mismatch = {
    open: mismatchOpen,
    onOpenChange: (open: boolean) => setMismatchClosed(!open),
    accountTimeZone: form.saved.timeZone ?? "UTC",
    deviceTimeZone: deviceZone,
    now: props.now,
    onDismiss: props.onDismissMismatch,
    onChoose: async (choice: TimeZoneChoice) => {
      const result = await props.onTimeZoneChoice?.(choice)
      if (!result?.error)
        form.replace({
          ...form.saved,
          timeZone: choice.timeZone,
          autoTimeZone: choice.alwaysFollowDevice,
        })
      return result
    },
  }

  if (props.loading)
    return (
      <SettingsCard titleId={`${id}-title`} title={title} description={description}>
        <div className="grid gap-5 border-t p-6" aria-busy="true">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center justify-between gap-6">
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-52" />
              </div>
              <Skeleton className="h-9 w-44" />
            </div>
          ))}
        </div>
      </SettingsCard>
    )

  if (missing && !manual) {
    const fallback = formatDate(now, "mdy", "UTC")
    return (
      <SettingsCard titleId={`${id}-title`} title={title} description={description}>
        <div className="grid justify-items-center gap-3 border-t px-6 pt-6 pb-8 text-center">
          <RegionEmptyInkArt />
          <h3 className="text-base font-semibold">Region isn&apos;t set yet</h3>
          <p className="text-muted-foreground max-w-sm text-sm">
            Until you choose, dates show as{" "}
            <span className="text-foreground font-mono">{fallback}</span> and times use UTC.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button type="button" variant="outline" onClick={() => setManual(true)}>
              Choose manually
            </Button>
            <Button
              type="button"
              disabled={disabled}
              onClick={() => void form.saveValue({ ...v, timeZone: deviceZone })}
            >
              <LocateFixedIcon />
              Use {deviceZone}
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">Detected from this browser</p>
          {form.error && (
            <p role="alert" className="text-destructive text-sm">
              {form.error}
            </p>
          )}
        </div>
      </SettingsCard>
    )
  }

  const languageChoices = props.languages.map((language) => ({
    value: language.value,
    label:
      language.nativeLabel && language.nativeLabel !== language.label
        ? `${language.label} · ${language.nativeLabel}`
        : language.label,
  }))
  const dateChoices = DATE_FORMATS.map((format) => ({
    value: format.value,
    label: `${formatDate(now, format.value, zone)} · ${format.pattern}`,
  }))
  const weekShort = WEEK_STARTS.find((w) => w.value === v.weekStart)?.short ?? "Mon"

  const footer = (
    <>
      <SaveStatus
        state={form.state}
        error={form.error}
      />
      <SaveActions
        auto={false}
        state={form.state}
        dirty={form.dirty}
        onCancel={form.cancel}
        onSave={() => void form.save()}
      />
    </>
  )

  const languageField = (
    <ChoiceSelect
      id={`${id}-language`}
      value={v.locale}
      choices={languageChoices}
      onValueChange={(locale) => set({ locale })}
      disabled={disabled}
      icon={
        <LanguagesIcon />
      }
      className="sm:w-60"
    />
  )
  const zoneField = (
    <ChoiceSelect
      id={`${id}-zone`}
      value={zone}
      choices={zoneChoices}
      onValueChange={(timeZone) => set({ timeZone, autoTimeZone: false })}
      disabled={disabled || v.autoTimeZone}
      icon={GLOBE}
      className="sm:w-60"
    />
  )
  const hourField = (
    <Segmented
      aria-label="Time format"
      value={String(v.hourCycle)}
      options={[
        { value: "12", label: "12-hour" },
        { value: "24", label: "24-hour" },
      ]}
      onValueChange={(hour) => set({ hourCycle: hour === "12" ? 12 : 24 })}
      disabled={disabled}
    />
  )
  const weekField = (
    <Segmented
      aria-label="First day of week"
      value={v.weekStart}
      options={WEEK_STARTS.map((w) => ({
        value: w.value,
        label: w.label,
      }))}
      onValueChange={(weekStart) =>
        set({ weekStart: WEEK_STARTS.find((w) => w.value === weekStart)?.value ?? "monday" })
      }
      disabled={disabled}
    />
  )

  const zoneNote = v.autoTimeZone
    ? "Turn off automatic time zone to choose one."
    : "Reminders and emails use this time zone."
  return (
    <SettingsCard
      titleId={`${id}-title`}
      title={title}
      description={description}
      footer={footer}
      className="max-w-2xl"
    >
      <div className="divide-y border-t">
        <SettingRow
          label="Language"
          description="Used in menus, emails and notifications."
          htmlFor={`${id}-language`}
        >
          {languageField}
        </SettingRow>
        <SettingRow
          label="Set time zone automatically"
          description={
            <>
              Detected <span className="text-foreground font-medium">{deviceZone}</span> from this
              browser.
            </>
          }
          htmlFor={`${id}-auto`}
        >
          <Switch
            id={`${id}-auto`}
            checked={v.autoTimeZone}
            onCheckedChange={(autoTimeZone) => set({ autoTimeZone })}
            disabled={disabled}
          />
        </SettingRow>
        <SettingRow label="Time zone" description={zoneNote} htmlFor={`${id}-zone`}>
          {zoneField}
        </SettingRow>
        <SettingRow label="Date format" htmlFor={`${id}-date`}>
          <ChoiceSelect
            id={`${id}-date`}
            value={v.dateFormat}
            choices={dateChoices}
            onValueChange={(format) =>
              set({ dateFormat: DATE_FORMATS.find((f) => f.value === format)?.value ?? "dmy" })
            }
            disabled={disabled}
            icon={
              <CalendarIcon />
            }
            className="sm:w-60"
          />
        </SettingRow>
        <SettingRow label="Time format">{hourField}</SettingRow>
        <SettingRow label="First day of week">{weekField}</SettingRow>
        <div className="px-6 py-4">
          <div aria-live="polite" className="bg-muted/40 grid gap-1 rounded-lg border p-3">
            <span className="text-muted-foreground flex items-center gap-1.5 text-xs [&_svg]:size-3.5">
              <EyeIcon />
              Preview
            </span>
            <p className="text-sm font-medium">
              {formatLongDate(now, v.locale, zone)} at {formatTime(now, v.hourCycle, zone)}
            </p>
            <p className="text-muted-foreground font-mono text-xs">
              {formatDate(now, v.dateFormat, zone)}, {formatTime(now, v.hourCycle, zone)}{" "}
              {zoneAbbreviation(now, zone)} · week starts {weekShort}
            </p>
          </div>
        </div>
      </div>
      <TimeZoneMismatchDialog {...mismatch} />
    </SettingsCard>
  )
}
