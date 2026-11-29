/** The voice of every answer. */
// Copyright (c) 2026 AuthUI · shared file e150baa9 · MIT License · https://authui.pro/license

export type AssistantTone = "default" | "friendly" | "concise" | "formal"

/** How long answers are. */
export type ResponseLength = "short" | "medium" | "long"

/** Measurement units in answers. */
export type MeasurementUnits = "metric" | "imperial"

/** How the assistant answers for one account, and what it may use. */
export interface AssistantPreferences {
  tone: AssistantTone
  length: ResponseLength
  /** A `LANGUAGES` value: "auto" answers in the language of the message. */
  language: string
  units: MeasurementUnits
  /** Look up current information on the web and cite sources. */
  webSearch: boolean
  /** Show follow-up questions under answers. */
  suggestions: boolean
  /** Keep reasoning steps open under answers. */
  reasoning: boolean
}

/** One choice of a list: what is saved and what is shown. */
export interface PreferenceOption<T extends string = string> {
  value: T
  label: string
}

/** The tones, with a line showing how each one reads. */
export const TONES: readonly (PreferenceOption<AssistantTone> & { sample: string })[] = [
  { value: "default", label: "Default", sample: "Here's a summary of the reasons." },
  { value: "friendly", label: "Friendly", sample: "Happy to help! Here's what I found…" },
  { value: "concise", label: "Concise", sample: "Top 3 reasons: price, integrations, switching." },
  { value: "formal", label: "Formal", sample: "Please find the summary below." },
]

export const LENGTHS: readonly PreferenceOption<ResponseLength>[] = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
]

/** Answer languages; "auto" follows the message. Pass your own list to the blocks. */
export const LANGUAGES: readonly PreferenceOption[] = [
  { value: "auto", label: "Match my message" },
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "de", label: "Deutsch" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
]

export const UNITS: readonly PreferenceOption<MeasurementUnits>[] = [
  { value: "metric", label: "Metric" },
  { value: "imperial", label: "Imperial" },
]

/** What a new account starts with, and what "Reset to defaults" restores. */
export const DEFAULT_PREFERENCES: AssistantPreferences = {
  tone: "default",
  length: "medium",
  language: "auto",
  units: "metric",
  webSearch: true,
  suggestions: true,
  reasoning: false,
}

/** The label of a value in a list, or the value itself. */
export function labelOf(options: readonly PreferenceOption[], value: string) {
  return options.find((option) => option.value === value)?.label ?? value
}
