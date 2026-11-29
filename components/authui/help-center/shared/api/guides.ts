import { HELP_CENTER_PAGES } from "../config/routes"

// Copyright (c) 2026 AuthUI · shared file 78c584ca · MIT License · https://authui.pro/license

/** A guide in a list. */
export interface GuideLink {
  title: string
  category: string
  href: string
}

/** A guide's link: `path` is under the guides page ("api/rotate-key"). */
export function guideLink(title: string, category: string, path: string): GuideLink {
  return { title, category, href: `${HELP_CENTER_PAGES.guides.href}/${path}` }
}

/** The guides more than one page links to. */
export const GUIDES = {
  verifySignatures: guideLink(
    "Verify webhook signatures",
    "API & integrations",
    "api/verify-signatures",
  ),
  rotateSecret: guideLink(
    "Rotate a webhook signing secret",
    "API & integrations",
    "api/rotate-signing-secret",
  ),
  rotateKey: guideLink(
    "Rotate an API key without downtime",
    "API & integrations",
    "api/rotate-key",
  ),
  samlLoops: guideLink("Troubleshoot SAML sign-in loops", "Sign-in & SSO", "sign-in/saml-loops"),
  passkeys: guideLink("Sign in with a passkey", "Sign-in & SSO", "sign-in/passkeys"),
  acsUrl: guideLink("Check your identity provider's ACS URL", "Sign-in & SSO", "sign-in/acs-url"),
  vatId: {
    title: HELP_CENTER_PAGES.article.title,
    category: "Billing & plans",
    href: HELP_CENTER_PAGES.article.href,
  },
  transferOwnership: guideLink(
    "Transfer workspace ownership",
    "Teams & roles",
    "teams/transfer-ownership",
  ),
} satisfies Record<string, GuideLink>

const billing = (title: string, slug: string) =>
  guideLink(title, "Billing & plans", `billing/${slug}`)

/** The Billing & plans guides (the category page lists them, the article links some). */
export const BILLING_GUIDES = {
  comparePlans: billing("Compare Free, Pro and Team", "compare-plans"),
  changePlan: billing("Change your plan or number of seats", "change-plan"),
  upgradeToTeam: billing("Upgrade from Pro to Team", "upgrade-to-team"),
  trialEnds: billing("What happens when a trial ends", "trial-ends"),
  addOns: billing("How add-ons are billed", "add-ons"),
  downloadInvoice: billing("Download an invoice", "download-invoice"),
  vatId: GUIDES.vatId,
  billingEmail: billing("Change the billing email", "billing-email"),
  reissueInvoice: billing("Get an invoice reissued", "reissue-invoice"),
  proration: billing("How proration works", "proration"),
  updateCard: billing("Update your card", "update-card"),
  paymentFailed: billing("Why a payment failed", "payment-failed"),
  bankTransfer: billing("Pay by bank transfer (Team)", "bank-transfer"),
  refund: billing("Ask for a refund", "refund"),
  cancel: billing("Cancel a subscription", "cancel"),
} satisfies Record<string, GuideLink>

/** A guide category; `icon` names the icon the page draws for it. */
export interface GuideCategory {
  id: string
  title: string
  description: string
  count: number
  icon: "flag" | "key" | "card" | "users" | "code" | "lock"
  href: string
}

/** The category the category page shows. */
export const BILLING_CATEGORY: GuideCategory = {
  id: "billing",
  title: "Billing & plans",
  description: "Plans, seats, invoices, payment methods, refunds.",
  count: 15,
  icon: "card",
  href: HELP_CENTER_PAGES.category.href,
}

/** The guide categories (86 guides). */
export const GUIDE_CATEGORIES: readonly GuideCategory[] = [
  {
    id: "start",
    title: "Getting started",
    description: "Create a workspace, invite your team, connect your app.",
    count: 12,
    icon: "flag",
    href: "/help/guides/getting-started",
  },
  {
    id: "sso",
    title: "Sign-in & SSO",
    description: "Magic links, passkeys, SSO and two-factor.",
    count: 18,
    icon: "key",
    href: "/help/guides/sign-in",
  },
  BILLING_CATEGORY,
  {
    id: "teams",
    title: "Teams & roles",
    description: "Members, roles, ownership transfer, leaving.",
    count: 9,
    icon: "users",
    href: "/help/guides/teams",
  },
  {
    id: "api",
    title: "API & integrations",
    description: "API keys, webhooks, rate limits, the CLI.",
    count: 21,
    icon: "code",
    href: "/help/guides/api",
  },
  {
    id: "security",
    title: "Security & privacy",
    description: "Audit log, sessions, data export, compliance.",
    count: 11,
    icon: "lock",
    href: "/help/guides/security",
  },
]

/** Guides picked for the workspace (the overview). */
export const RECOMMENDED_GUIDES: readonly GuideLink[] = [
  GUIDES.verifySignatures,
  GUIDES.samlLoops,
  GUIDES.vatId,
  GUIDES.transferOwnership,
]

/** The most read guides this week. */
export const POPULAR_GUIDES: readonly (GuideLink & { views: string })[] = [
  { ...GUIDES.samlLoops, views: "2.1k views" },
  { ...GUIDES.passkeys, views: "1.8k views" },
  { ...GUIDES.rotateKey, views: "1.2k views" },
  { ...GUIDES.vatId, views: "940 views" },
]
