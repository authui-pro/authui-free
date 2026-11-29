"use client"

import { useId, useState, useSyncExternalStore } from "react"

import { GlobeIcon, LocateFixedIcon, LanguagesIcon, CircleCheckIcon, EyeIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import { RegionEmptyInkArt } from "../illustrations/region-empty-ink-art"
import { ChoiceSelect } from "../prefs-kit/choice-select"
import { Segmented } from "../prefs-kit/segmented"
import { SaveActions, SaveStatus, SettingsCard } from "../prefs-kit/settings-card"
import { useSettingsDraft, type SaveResult } from "../prefs-kit/use-settings-draft"

import {
  allTimeZones,
  browserTimeZone,
  DATE_FORMATS,
  formatDate,
  formatTime,
  monthGrid,
  WEEK_STARTS,
  zoneAbbreviation,
  zoneLabel,
  type DateFormat,
  type HourCycle,
  type WeekStart,
} from "./region-format"

// Copyright (c) 2026 AuthUI · language-region 1.0.0 · MIT License · https://authui.pro/license
export type { DateFormat, HourCycle, WeekStart } from "./region-format"

/** The account's language and region settings. `null` = not chosen yet. */
export interface RegionSettings {
  /** A BCP 47 tag, e.g. "en-GB". */
  locale: string | null
  /** A region code, e.g. "DE": what formats default to. */
  region: string | null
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
  regions: readonly { value: string; label: string }[]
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
  description = "Changes show up in the preview before you save.",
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
  const regionField = (
    <ChoiceSelect
      id={`${id}-region`}
      value={form.draft.region ?? ""}
      choices={[{ value: "", label: "Not set" }, ...props.regions]}
      onValueChange={(region) => set({ region: region || null })}
      disabled={disabled}
      className="sm:w-60"
    />
  )
  const zoneField = (
    <ChoiceSelect
      id={`${id}-zone`}
      value={zone}
      choices={zoneChoices}
      onValueChange={(timeZone) => set({ timeZone, autoTimeZone: false })}
      disabled={disabled}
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
        label: w.short,
      }))}
      onValueChange={(weekStart) =>
        set({ weekStart: WEEK_STARTS.find((w) => w.value === weekStart)?.value ?? "monday" })
      }
      disabled={disabled}
    />
  )

  const month = monthGrid(now, v.weekStart, zone)
  return (
    <SettingsCard
      titleId={`${id}-title`}
      title={title}
      description={description}
      footer={footer}
      className="max-w-3xl"
    >
      <div className="grid border-t md:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="grid content-start gap-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label htmlFor={`${id}-language`} className="text-sm font-medium">
                Language
              </label>
              {languageField}
            </div>
            <div className="grid gap-2">
              <label htmlFor={`${id}-region`} className="text-sm font-medium">
                Region
              </label>
              {regionField}
            </div>
          </div>
          <div className="grid gap-2">
            <label htmlFor={`${id}-zone`} className="text-sm font-medium">
              Time zone
            </label>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">{zoneField}</div>
              <Button
                type="button"
                variant="outline"
                disabled={disabled || zone === deviceZone}
                onClick={() => set({ timeZone: deviceZone })}
              >
                <LocateFixedIcon />
                Detect
              </Button>
            </div>
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs [&_svg]:size-3.5">
              {zone === deviceZone ? (
                <>
                  <CircleCheckIcon />
                  Matches this browser
                </>
              ) : (
                `This browser is in ${deviceZone}`
              )}
            </p>
          </div>
          <div className="grid gap-2">
            <p id={`${id}-date`} className="text-sm font-medium">
              Date format
            </p>
            <RadioGroup
              aria-labelledby={`${id}-date`}
              value={v.dateFormat}
              onValueChange={(format) =>
                set({ dateFormat: DATE_FORMATS.find((f) => f.value === format)?.value ?? "dmy" })
              }
              disabled={disabled}
              className="gap-2"
            >
              {DATE_FORMATS.map((format) => (
                <label
                  key={format.value}
                  htmlFor={`${id}-date-${format.value}`}
                  className="has-data-checked:border-primary flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5"
                >
                  <RadioGroupItem id={`${id}-date-${format.value}`} value={format.value} />
                  <span className="flex-1 font-mono text-sm">
                    {formatDate(now, format.value, zone)}
                  </span>
                  <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-xs">
                    {format.tag}
                  </span>
                </label>
              ))}
            </RadioGroup>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <div className="grid gap-2">
              <p className="text-sm font-medium">Time format</p>
              {hourField}
            </div>
            <div className="grid gap-2">
              <p className="text-sm font-medium">Week starts on</p>
              {weekField}
            </div>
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
          <div className="bg-card rounded-lg border p-3">
            <p className="mb-2 text-sm font-medium">{month.title}</p>
            <div className="grid grid-cols-7 gap-y-1 text-center text-xs tabular-nums">
              {month.weekdays.map((day) => (
                <span key={day} className="text-muted-foreground">
                  {day}
                </span>
              ))}
              {month.weeks.flat().map((day) => (
                <span
                  key={day.key}
                  className={cn(
                    "mx-auto grid size-6 place-items-center rounded-md",
                    day.muted && "text-muted-foreground/60",
                    day.today && "bg-primary text-primary-foreground font-semibold",
                  )}
                >
                  {day.day}
                </span>
              ))}
            </div>
          </div>
          <dl className="bg-card divide-y rounded-lg border text-xs">
            {[
              [
                "Invoice due",
                formatDate(new Date(now.getTime() + 4 * 86_400_000), v.dateFormat, zone),
              ],
              [
                "Team sync",
                `${formatTime(now, v.hourCycle, zone)}–${formatTime(new Date(now.getTime() + 2_700_000), v.hourCycle, zone)}`,
              ],
              [
                "Last edited",
                `${formatDate(now, v.dateFormat, zone)}, ${formatTime(now, v.hourCycle, zone)}`,
              ],
            ].map(([label, text]) => (
              <div key={label} className="flex items-center justify-between gap-2 px-3 py-2">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-mono">{text}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground text-xs">
            Now: {formatTime(now, v.hourCycle, zone)} {zoneAbbreviation(now, zone)} · week starts{" "}
            {weekShort}
          </p>
        </aside>
      </div>
    </SettingsCard>
  )
}
