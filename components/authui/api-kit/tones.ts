import type { HttpMethod } from "./types"

// Copyright (c) 2026 AuthUI · shared file bbc16814 · MIT License · https://authui.pro/license

/**
 * One status family for every API block: ok = emerald, warn = amber (4xx incl. 429, test mode,
 * retrying), bad = red (5xx, failing), info = blue (GET, request volume). Text passes AA on its
 * own tint and on the card in both themes; fills are ≥ 3:1 on the card.
 */
export type Tone = "neutral" | "ok" | "warn" | "bad" | "info"

/** Text in a tone. */
export const TONE_TEXT: Record<Tone, string> = {
  neutral: "text-foreground",
  ok: "text-emerald-700 dark:text-emerald-400",
  warn: "text-amber-700 dark:text-amber-400",
  bad: "text-red-700 dark:text-red-400",
  info: "text-blue-700 dark:text-blue-400",
}

/** A tinted surface with its text: badges, bars, notes. */
export const TONE_SOFT: Record<Tone, string> = {
  neutral: "bg-muted text-foreground",
  ok: "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  warn: "bg-amber-500/15 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  bad: "bg-red-500/12 text-red-700 dark:bg-red-500/15 dark:text-red-400",
  info: "bg-blue-500/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
}

/** Solid fills: bars, dots, meters. */
export const TONE_FILL: Record<Tone, string> = {
  neutral: "bg-foreground",
  ok: "bg-emerald-600 dark:bg-emerald-400",
  warn: "bg-amber-600 dark:bg-amber-400",
  bad: "bg-red-600 dark:bg-red-400",
  info: "bg-blue-500 dark:bg-blue-400",
}

/** The same fills for SVG shapes. */
export const TONE_SVG_FILL: Record<Tone, string> = {
  neutral: "fill-muted-foreground",
  ok: "fill-emerald-600 dark:fill-emerald-400",
  warn: "fill-amber-600 dark:fill-amber-400",
  bad: "fill-red-600 dark:fill-red-400",
  info: "fill-blue-500 dark:fill-blue-400",
}

/** The same colours for SVG lines. */
export const TONE_STROKE: Record<Tone, string> = {
  neutral: "stroke-muted-foreground",
  ok: "stroke-emerald-600 dark:stroke-emerald-400",
  warn: "stroke-amber-600 dark:stroke-amber-400",
  bad: "stroke-red-600 dark:stroke-red-400",
  info: "stroke-blue-500 dark:stroke-blue-400",
}

/** "No data / not sent": always a shorter bar plus a legend entry, never the border colour. */
export const NO_DATA_FILL = "bg-muted-foreground/30"

/** 2xx ok, 3xx neutral, 4xx (429 too) warn, 5xx and no response bad. */
export function httpTone(code: number | null): Tone {
  if (code === null || code >= 500 || code < 100) return "bad"
  if (code >= 400) return "warn"
  if (code >= 300) return "neutral"
  return "ok"
}

/** GET info, POST ok, PUT/PATCH warn, DELETE bad. */
export function methodTone(method: HttpMethod): Tone {
  if (method === "GET") return "info"
  if (method === "POST") return "ok"
  if (method === "DELETE") return "bad"
  return "warn"
}

/** A used share of a limit: past `warnAt` warns, at 100% it's bad. */
export function shareTone(share: number, warnAt = 0.8): Tone {
  if (share >= 1) return "bad"
  if (share >= warnAt) return "warn"
  return "ok"
}
