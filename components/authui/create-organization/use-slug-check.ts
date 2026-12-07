"use client"

import { useEffect, useRef, useState } from "react"

import { SLUG_PATTERN, type SlugCheck, type SlugState } from "./create-organization-data"

// Copyright (c) 2026 AuthUI · shared file 11afab25 · MIT License · https://authui.pro/license

/**
 * The URL field's state for `slug`: invalid names are caught here; valid ones go to `check`
 * (your backend) 400 ms after the last keystroke, the first one at once. Without `check` a valid
 * name stays `idle` (your backend decides on create). A failed check counts as unknown (`idle`).
 */
export function useSlugCheck(
  slug: string,
  check?: (slug: string) => SlugCheck | Promise<SlugCheck>,
): SlugState {
  const [result, setResult] = useState<{ slug: string; check: SlugCheck | null } | null>(null)
  const checked = useRef(false)
  const valid = SLUG_PATTERN.test(slug)
  const asked = Boolean(check) && valid

  useEffect(() => {
    if (!asked || !check) return
    let stale = false
    const timer = setTimeout(
      () => {
        checked.current = true
        Promise.resolve()
          .then(() => check(slug))
          .then((answer) => !stale && setResult({ slug, check: answer }))
          .catch(() => !stale && setResult({ slug, check: null }))
      },
      checked.current ? 400 : 0,
    )
    return () => {
      stale = true
      clearTimeout(timer)
    }
    // Only the name decides; `check` may be a new function each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, asked])

  if (!slug) return { status: "idle" }
  if (!valid) return { status: "invalid" }
  if (!asked) return { status: "idle" }
  if (result?.slug !== slug) return { status: "checking" }
  return result.check ?? { status: "idle" }
}

/** Whether the organization can be created with this URL state. */
export const slugReady = (state: SlugState) =>
  state.status === "available" || state.status === "idle"
