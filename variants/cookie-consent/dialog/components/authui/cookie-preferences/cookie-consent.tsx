"use client"

import { useState } from "react"

import { CookieIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { errorMessage } from "../data-kit/data-error"
import { FormError } from "../data-kit/settings-card"
import {
  consentAll,
  type Consent,
  type ConsentMethod,
  type CookieCategory,
  type CookieTable,
} from "./consent"
import { CookieDialog } from "./cookie-dialog"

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
  "functional",
  "analytics",
  "marketing",
]

const PLACE = "fixed inset-x-0 bottom-0 z-50 p-4"

/**
 * Cookie consent as a banner along the bottom
 * , shown until a choice is made: Reject all and Accept all weigh the same
 * , and a dialog chooses category by category
 * . Nothing optional is on until the visitor says so.
 */
export function CookieConsent(props: CookieConsentProps) {
  const site = props.siteName ?? "this site"
  const [draft, setDraft] = useState<Consent>(props.value ?? consentAll(false))
  const [dismissed, setDismissed] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState(false)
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
      setDialog(false)
      close()
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  const dialogs = (
    <CookieDialog
      open={dialog}
      onOpenChange={setDialog}
      categories={CATEGORIES}
      value={draft}
      onValueChange={setDraft}
      cookies={props.cookies}
      siteName={site}
      pending={pending}
      onDecide={(method) => void decide(method)}
    />
  )

  if (!visible) return null

  const policy = props.policyHref && (
    <a href={props.policyHref} className="text-foreground underline underline-offset-4">
      Cookie policy
    </a>
  )

  return (
    <div role="region" aria-label="Cookie consent" className={PLACE}>
      <div className="bg-card text-card-foreground mx-auto flex max-w-4xl flex-col gap-4 rounded-xl border p-4 text-sm shadow-lg sm:flex-row sm:items-center">
        <span className="bg-muted hidden size-12 flex-none place-items-center rounded-full sm:grid">
          <CookieIcon className="size-5" />
        </span>
        <div className="grid flex-1 gap-1">
          <p className="font-medium">We use cookies</p>
          <p className="text-muted-foreground">
            Necessary ones keep {site} working. The rest only with your OK. {policy}
          </p>
          {error && <FormError>{error}</FormError>}
        </div>
        <div className="flex flex-wrap gap-2 sm:flex-none">
          <Button type="button" variant="ghost" disabled={pending} onClick={() => setDialog(true)}>
            Customize
          </Button>
          <Button type="button" disabled={pending} onClick={() => void decide("reject-all")}>
            Reject all
          </Button>
          <Button type="button" disabled={pending} onClick={() => void decide("accept-all")}>
            Accept all
          </Button>
        </div>
      </div>
      {dialogs}
    </div>
  )

}
