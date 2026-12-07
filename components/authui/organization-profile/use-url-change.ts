"use client"

import { useState } from "react"

import { formatDate } from "../teams-kit/format"
import { isTeamsError } from "../teams-kit/teams-error"
import type { DateInput } from "../teams-kit/types"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { addDays, addressOf, type UrlChangeInput } from "./organization-profile-data"
import { showUrlChangedToast } from "./profile-toasts"

// Copyright (c) 2026 AuthUI · shared file a3ded6b3 · MIT License · https://authui.pro/license

/** A URL change that worked: what the "moved to a new URL" view shows. */
export interface UrlChangeDone {
  from: string
  to: string
  redirect: boolean
}

/**
 * The state of a URL change: the redirect and email choices, until when old links redirect
 * ("Dec 29, 2026", `redirectDays` after `now`), and `change` that runs `before` (other fields'
 * save) and `onChangeUrl`, then remembers the change and shows the "URL changed" toast.
 */
export function useUrlChange({
  organization,
  urlPrefix,
  onChangeUrl,
  redirectDays,
  now,
  locale,
  timeZone,
  defaultRedirect = true,
  defaultNotify = false,
}: {
  organization: { id: string; slug: string }
  urlPrefix: string
  onChangeUrl: (input: UrlChangeInput) => TeamsResult
  redirectDays: number
  now?: DateInput
  locale?: string
  timeZone?: string
  defaultRedirect?: boolean
  defaultNotify?: boolean
}) {
  const [redirect, setRedirect] = useState(defaultRedirect)
  const [notify, setNotify] = useState(defaultNotify)
  const [done, setDone] = useState<UrlChangeDone | null>(null)
  const action = useTeamsAction()
  const [openedAt] = useState(() => Date.now())
  const until = formatDate(addDays(now ?? openedAt, redirectDays), { locale, timeZone })

  /** `choices` holds only what the form asks (a choice left out isn't sent). */
  async function change(
    slug: string,
    choices: { redirect?: boolean; notify?: boolean },
    before?: () => TeamsResult,
  ) {
    const input: UrlChangeInput = {
      organizationId: organization.id,
      slug,
      previousSlug: organization.slug,
      ...choices,
    }
    const ok = await action.run(async () => {
      if (before) {
        const result = await before()
        if (isTeamsError(result)) return result
      }
      return onChangeUrl(input)
    })
    if (!ok) return false
    const redirecting = choices.redirect ?? false
    setDone({ from: organization.slug, to: slug, redirect: redirecting })
    showUrlChangedToast(addressOf(urlPrefix, slug), redirecting ? until : undefined)
    return true
  }

  return {
    redirect,
    setRedirect,
    notify,
    setNotify,
    until,
    done,
    change,
    pending: action.pending,
    error: action.error,
    setError: action.setError,
  }
}
