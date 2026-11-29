// Copyright (c) 2026 AuthUI · shared file 548988fb · MIT License · https://authui.pro/license

export type DraftValues = Record<string, unknown>

/** One edited field: its key, its label, what was saved and what it is now. */
export interface DraftChange {
  key: string
  label: string
  from: unknown
  to: unknown
}

/** Whether two field values are the same (arrays and plain objects compared by content). */
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false
  return JSON.stringify(a) === JSON.stringify(b)
}

/** The edited fields, in the order of `values`, labelled with `labels` (else the key). */
export function changesOf(
  initial: DraftValues,
  values: DraftValues,
  labels: Partial<Record<string, string>> = {},
): DraftChange[] {
  return Object.keys(values)
    .filter((key) => !sameValue(initial[key], values[key]))
    .map((key) => ({ key, label: labels[key] ?? key, from: initial[key], to: values[key] }))
}

/** A value as people read it: switches as On / Off, lists joined, empty as "Empty". */
export function formatValue(value: unknown): string {
  if (value === true) return "On"
  if (value === false) return "Off"
  if (value === null || value === undefined || value === "") return "Empty"
  if (Array.isArray(value)) return value.length === 0 ? "None" : value.map(formatValue).join(", ")
  if (typeof value === "object") return JSON.stringify(value)
  return String(value as string | number)
}

/** "1 field" / "3 fields". */
export function countLabel(count: number, one: string, many: string) {
  return `${String(count)} ${count === 1 ? one : many}`
}
