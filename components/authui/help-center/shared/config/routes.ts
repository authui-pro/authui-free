/** A sidebar entry a page lights up. */
// Copyright (c) 2026 AuthUI · shared file 3d0baf1c · MIT License · https://authui.pro/license

export type HelpCenterNav =
  | "overview"
  | "requests"
  | "new-request"
  | "chat"
  | "status"
  | "guides"
  | "changelog"
  | "security"
  | "account"
  | "notifications"

/** The search page: search forms send `q` to it. */
export const HELP_CENTER_SEARCH = "/help/search"

/** Where "Sign out" goes. Make it a POST in your app (a link can be prefetched or forged). */
export const HELP_CENTER_SIGN_OUT = "/sign-out"

/**
 * Every Help Center page: its title, its URL (change the hrefs to your routes), the sidebar entry
 * it lights up (`nav`), the pages above it in the breadcrumbs (`crumbs`) and a short last crumb.
 * `request`, `no-access` and `incident` stand for route patterns (`/help/requests/[id]`): their
 * href is one sample, build real links with `requestHref` and `incidentHref`, and the page passes
 * its own last crumb to the shell (`<HelpCenterShell crumb="#4807">`).
 */
export const HELP_CENTER_PAGES = {
  overview: { title: "Overview", href: "/help", nav: "overview" },
  requests: { title: "My requests", href: "/help/requests", nav: "requests" },
  request: {
    title: "Request #4832",
    href: "/help/requests/4832",
    nav: "requests",
    crumbs: ["requests"],
    crumb: "#4832",
  },
  "new-request": {
    title: "New request",
    href: "/help/requests/new",
    nav: "new-request",
    crumbs: ["requests"],
  },
  "requests-empty": { title: "My requests", href: "/help/requests?view=empty", nav: "requests" },
  "request-sent": {
    title: "Request sent",
    href: "/help/requests/4832/sent",
    nav: "requests",
    crumbs: ["requests"],
  },
  "no-access": {
    title: "Request #4688",
    href: "/help/requests/4688",
    nav: "requests",
    crumbs: ["requests"],
    crumb: "#4688",
  },
  category: {
    title: "Billing & plans",
    href: "/help/guides/billing",
    nav: "guides",
    crumbs: ["guides"],
  },
  article: {
    title: "Add a VAT ID to future invoices",
    href: "/help/guides/billing/add-vat-id",
    nav: "guides",
    crumbs: ["guides", "category"],
    crumb: "Add a VAT ID",
  },
  guides: { title: "Guides", href: "/help/guides", nav: "guides" },
  search: { title: "Search", href: HELP_CENTER_SEARCH },
  status: { title: "System status", href: "/help/status", nav: "status" },
  incident: {
    title: "Webhook deliveries delayed",
    href: "/help/status/incidents/2026-11-21",
    nav: "status",
    crumbs: ["status"],
    crumb: "Nov 21 incident",
  },
  changelog: { title: "Changelog", href: "/help/changelog", nav: "changelog" },
  chat: { title: "Live chat", href: "/help/chat", nav: "chat" },
  security: { title: "Trust & data", href: "/help/trust", nav: "security" },
  account: { title: "Account", href: "/help/account", nav: "account" },
  notifications: {
    title: "Notifications",
    href: "/help/account/notifications",
    nav: "notifications",
    crumbs: ["account"],
  },
} as const

/** The id of a Help Center page. */
export type HelpCenterPage = keyof typeof HELP_CENTER_PAGES

/** What the shell reads of a page entry. */
export interface HelpCenterPageInfo {
  title: string
  href: string
  nav?: HelpCenterNav
  crumbs?: readonly HelpCenterPage[]
  crumb?: string
}

/** One page's entry, widened to `HelpCenterPageInfo`. */
export function helpCenterPage(page: HelpCenterPage): HelpCenterPageInfo {
  return HELP_CENTER_PAGES[page]
}

/** A request's thread ("/help/requests/4807"). */
export function requestHref(id: string): string {
  return `${HELP_CENTER_PAGES.requests.href}/${encodeURIComponent(id)}`
}

/** An incident's page, by its day ("2026-11-21"). */
export function incidentHref(date: string): string {
  return `${HELP_CENTER_PAGES.status.href}/incidents/${encodeURIComponent(date)}`
}

/** Search results for `q` ("/help/search?q=sso+loop"), the empty search page without one. */
export function searchHref(q?: string): string {
  const query = q?.trim()
  return query
    ? `${HELP_CENTER_SEARCH}?${new URLSearchParams({ q: query }).toString()}`
    : HELP_CENTER_SEARCH
}

/** The URL parameters the new request page reads (its props of the same names). */
export const NEW_REQUEST_PARAMS = { topic: "topic", subject: "subject", followUp: "follow-up" }

/**
 * The new request form, filled in: `topic` (a topic id, "billing"), `subject`, `followUp` (the id
 * of a closed request this one continues).
 */
export function newRequestHref({
  topic,
  subject,
  followUp,
}: { topic?: string; subject?: string; followUp?: string } = {}): string {
  const params = new URLSearchParams()
  if (topic) params.set(NEW_REQUEST_PARAMS.topic, topic)
  if (subject) params.set(NEW_REQUEST_PARAMS.subject, subject)
  if (followUp) params.set(NEW_REQUEST_PARAMS.followUp, followUp)
  const query = params.toString()
  const href = HELP_CENTER_PAGES["new-request"].href
  return query ? `${href}?${query}` : href
}
