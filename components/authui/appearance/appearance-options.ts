/** Light, dark, or whatever the device prefers. */
// Copyright (c) 2026 AuthUI · shared file 2dfcf0b6 · MIT License · https://authui.pro/license

export type ThemeChoice = "light" | "dark" | "system"
/** Room around rows in lists and tables. */
export type Density = "comfortable" | "compact"
/** How round corners are. */
export type Radius = "none" | "small" | "medium" | "large"

/** An accent the app offers: its value, name and a CSS colour to show. */
export interface AccentChoice {
  value: string
  label: string
  color: string
}

/** The accents offered when none are passed. */
export const DEFAULT_ACCENTS: readonly AccentChoice[] = [
  { value: "neutral", label: "Neutral", color: "#3f3f46" },
  { value: "blue", label: "Blue", color: "#2563eb" },
  { value: "violet", label: "Violet", color: "#7c3aed" },
  { value: "green", label: "Green", color: "#16a34a" },
  { value: "orange", label: "Orange", color: "#ea580c" },
  { value: "rose", label: "Rose", color: "#e11d48" },
]

export const THEMES: readonly { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

export const DENSITIES: readonly { value: Density; label: string; note: string }[] = [
  { value: "comfortable", label: "Comfortable", note: "More space around rows" },
  { value: "compact", label: "Compact", note: "More rows on screen" },
]

export const RADII: readonly { value: Radius; label: string; px: number }[] = [
  { value: "none", label: "None", px: 0 },
  { value: "small", label: "Small", px: 6 },
  { value: "medium", label: "Medium", px: 10 },
  { value: "large", label: "Large", px: 14 },
]

/** The CSS colour of an accent value: a listed accent's colour, or the value itself (a hex). */
export function accentColor(value: string, accents: readonly AccentChoice[]): string {
  return accents.find((accent) => accent.value === value)?.color ?? value
}
