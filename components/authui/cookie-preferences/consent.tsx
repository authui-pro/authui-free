import { ShieldCheckIcon, SlidersHorizontalIcon, ChartColumnIcon, MegaphoneIcon } from "lucide-react"
// Copyright (c) 2026 AuthUI · shared file 3365c8cd · MIT License · https://authui.pro/license

/** Optional cookie categories; Necessary is always on and never asked about. */
export type CookieCategory = "functional" | "analytics" | "marketing"

/** The visitor's choice per optional category. */
export type Consent = Record<CookieCategory, boolean>

/** How the choice was made. */
export type ConsentMethod = "accept-all" | "reject-all" | "custom"

/** One cookie: its name, what it is for and how long it is kept (seconds). */
export interface CookieInfo {
  name: string
  purpose: string
  maxAge: number
}

/** Your cookies by category, for the lists. */
export type CookieTable = Partial<Record<CookieCategory | "necessary", readonly CookieInfo[]>>

export const CATEGORY_INFO: Record<
  CookieCategory | "necessary",
  { label: string; description: string }
> = {
  necessary: {
    label: "Necessary",
    description: "Keep you signed in, protect forms and remember this choice.",
  },
  functional: { label: "Functional", description: "Remember your language, theme and layout." },
  analytics: {
    label: "Analytics",
    description: "Count visits and see which pages help, without your name.",
  },
  marketing: { label: "Marketing", description: "Measure ads and show offers on other sites." },
}

/** A category's icon. */
export function CategoryIcon({
  category,
  className,
}: {
  category: CookieCategory | "necessary"
  className?: string
}) {
  if (category === "necessary")
    return (
      <ShieldCheckIcon className={className} />
    )
  if (category === "functional")
    return (
      <SlidersHorizontalIcon className={className} />
    )
  if (category === "analytics")
    return (
      <ChartColumnIcon className={className} />
    )
  return (
    <MegaphoneIcon className={className} />
  )
}

/** Every category on (`true`) or off. */
export function consentAll(on: boolean): Consent {
  return { functional: on, analytics: on, marketing: on }
}

/** The cookie the choice is kept in on this browser. */
export const CONSENT_COOKIE = "cookie_consent"

/** The choice kept on this browser, or null when there is none (ask). */
export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null
  const raw = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw))
    if (typeof parsed !== "object" || parsed === null) return null
    const value = parsed as Partial<Record<CookieCategory, unknown>>
    return {
      functional: value.functional === true,
      analytics: value.analytics === true,
      marketing: value.marketing === true,
    }
  } catch {
    return null
  }
}

/** Keeps the choice on this browser (12 months by default). */
export function writeConsent(consent: Consent, maxAge = 365 * 86400) {
  if (typeof document === "undefined") return
  const value = encodeURIComponent(JSON.stringify(consent))
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${String(maxAge)}; Path=/; SameSite=Lax${secure}`
}
