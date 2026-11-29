"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

import { CookieCrumbsInkArt } from "../illustrations/cookie-crumbs-ink-art"
import { errorMessage } from "../data-kit/data-error"
import { FormError } from "../data-kit/settings-card"
import {
  CATEGORY_INFO,
  consentAll,
  type Consent,
  type ConsentMethod,
  type CookieCategory,
  type CookieTable,
} from "./consent"

// Copyright (c) 2026 AuthUI · cookie-consent 1.0.0 · MIT License · https://authui.pro/license
export {
  CONSENT_COOKIE,
  readConsent,
  writeConsent,
  type Consent,
  type ConsentMethod,
  type CookieCategory,
  type CookieInfo,
  type CookieTable,
} from "./consent"

export interface CookieConsentProps {
  /** The choice already made (from `readConsent()` or your backend); null: ask. */
  value: Consent | null
  /** Show it again, e.g. from a "Cookie settings" link in the footer. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Keeps the choice: `writeConsent(consent)` for this browser, your backend for a signed-in
   * account; then load what was allowed. Throw to show an error.
   */
  onChange: (consent: Consent, method: ConsentMethod) => Promise<void> | void
  /** Your cookies by category, listed in the preferences dialog. */
  cookies?: CookieTable
  /** A "Cookie policy" link; none without it. */
  policyHref?: string
  /** How the site is named in the copy (default "this site"). */
  siteName?: string
}

const CATEGORIES: readonly CookieCategory[] = [
  "analytics",
  "marketing",
]

const PLACE = "fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm"

/**
 * Cookie consent as a card in the corner
 * , shown until a choice is made: Reject all and Accept all weigh the same
 * . Nothing optional is on until the visitor says so.
 */
export function CookieConsent(props: CookieConsentProps) {
  const site = props.siteName ?? "this site"
  const [draft, setDraft] = useState<Consent>(props.value ?? consentAll(false))
  const [dismissed, setDismissed] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Opened again (from the footer): show it even after a choice made here.
  const [lastOpen, setLastOpen] = useState(props.open)
  if (props.open !== lastOpen) {
    setLastOpen(props.open)
    if (props.open) setDismissed(false)
  }

  const visible = !dismissed && (props.open ?? props.value === null)

  function close() {
    setDismissed(true)
    props.onOpenChange?.(false)
  }

  async function decide(method: ConsentMethod) {
    const consent = method === "custom" ? { ...draft } : consentAll(method === "accept-all")
    // Categories this setup doesn't ask about stay off.
    for (const category of ["functional", "analytics", "marketing"] as const)
      if (!CATEGORIES.includes(category)) consent[category] = false
    setPending(true)
    setError(null)
    try {
      await props.onChange(consent, method)
      setDraft(consent)
      close()
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  if (!visible) return null

  const policy = props.policyHref && (
    <a href={props.policyHref} className="text-foreground underline underline-offset-4">
      Cookie policy
    </a>
  )

  return (
    <div role="dialog" aria-label="Cookie consent" className={PLACE}>
      <div className="bg-card text-card-foreground grid gap-4 rounded-xl border p-5 text-sm shadow-lg">
        <CookieCrumbsInkArt className="justify-items-start" />
        <div className="grid gap-1.5">
          <h2 className="text-base font-semibold">Cookies on {site}</h2>
          <p className="text-muted-foreground">
            Nothing beyond the necessary is on until you say so. {policy}
          </p>
        </div>
        <ul className="divide-y">
          <li className="flex items-center justify-between gap-4 py-2">
            <span className="grid gap-0.5">
              <span className="font-medium">{CATEGORY_INFO.necessary.label}</span>
              <span className="text-muted-foreground text-xs">Sign-in, security, your choices</span>
            </span>
            <Badge variant="secondary">Always on</Badge>
          </li>
          {CATEGORIES.map((category) => (
            <li key={category} className="flex items-center justify-between gap-4 py-2">
              <label htmlFor={`cookie-${category}`} className="grid gap-0.5">
                <span className="font-medium">{CATEGORY_INFO[category].label}</span>
                <span className="text-muted-foreground text-xs">
                  {CATEGORY_INFO[category].description}
                </span>
              </label>
              <Switch
                id={`cookie-${category}`}
                checked={draft[category]}
                disabled={pending}
                onCheckedChange={(checked) => setDraft((now) => ({ ...now, [category]: checked }))}
              />
            </li>
          ))}
        </ul>
        {error && <FormError>{error}</FormError>}
        <div className="grid gap-2">
          <Button type="button" disabled={pending} onClick={() => void decide("custom")}>
            {pending ? "Saving…" : "Save choice"}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void decide("reject-all")}
            >
              Reject all
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => void decide("accept-all")}
            >
              Accept all
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
