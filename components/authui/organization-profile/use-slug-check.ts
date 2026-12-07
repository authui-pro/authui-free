"use client"

import { useEffect, useRef, useState } from "react"

import { slugProblem } from "./organization-profile-data"

// Copyright (c) 2026 AuthUI · shared file 915880d3 · MIT License · https://authui.pro/license

/**
 * Asks your backend whether a URL name is free: true = available. Throwing (offline) leaves
 * the question to the save, which your backend checks again.
 */
export type SlugCheck = (slug: string) => boolean | Promise<boolean>

export type SlugStatus =
  | { state: "same" }
  | { state: "invalid"; message: string }
  | { state: "checking" }
  | { state: "available" }
  | { state: "taken" }
  | { state: "unknown" }

/**
 * The state of a URL name being typed: unchanged, invalid (the rule it breaks), checking
 * (`delay` ms after the last key), available or taken. Without `check` a valid name counts as
 * available.
 */
export function useSlugCheck(
  slug: string,
  current: string,
  check?: SlugCheck,
  delay = 400,
): SlugStatus {
  const [result, setResult] = useState<{ slug: string; state: "available" | "taken" | "unknown" }>()
  const problem = slug === current ? null : slugProblem(slug)
  const ask = slug !== current && !problem && check !== undefined
  const checkRef = useRef(check)
  // A name the form starts with (a restored draft) is checked at once, typing after a pause.
  const [first] = useState(slug)
  const wait = slug === first ? 0 : delay
  useEffect(() => {
    checkRef.current = check
  })

  useEffect(() => {
    if (!ask) return undefined
    let live = true
    const timer = setTimeout(() => {
      Promise.resolve()
        .then(() => checkRef.current?.(slug) ?? true)
        .then(
          (available) => live && setResult({ slug, state: available ? "available" : "taken" }),
          () => live && setResult({ slug, state: "unknown" }),
        )
    }, wait)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [ask, slug, wait])

  if (slug === current) return { state: "same" }
  if (problem) return { state: "invalid", message: problem }
  if (!check) return { state: "available" }
  if (result?.slug !== slug) return { state: "checking" }
  return { state: result.state }
}

/** Whether a form may save this URL name. */
export const slugUsable = (status: SlugStatus) =>
  status.state === "same" || status.state === "available" || status.state === "unknown"
