import type { ApiScope, KeyAccess, KeyScopes, ScopeLevel } from "../api-kit/types"

// Copyright (c) 2026 AuthUI · shared file 09bdfa1e · MIT License · https://authui.pro/license

/**
 * The resources a key can reach, in the order people read them. Replace them with your API's:
 * `levels` lists what a resource offers (events and audit logs can only be read).
 */
export const KEY_RESOURCES: readonly ApiScope[] = [
  { id: "users", label: "Users", description: "Members and their profiles" },
  { id: "projects", label: "Projects", description: "Projects and their data" },
  { id: "invoices", label: "Invoices", description: "Invoices and payments" },
  { id: "files", label: "Files", description: "Uploads and attachments" },
  { id: "webhooks", label: "Webhooks", description: "Webhook URLs and secrets" },
  { id: "events", label: "Events", description: "The event stream", levels: ["none", "read"] },
  {
    id: "audit_logs",
    label: "Audit logs",
    description: "Sign-ins and admin changes",
    levels: ["none", "read"],
  },
]

/** How each access level reads in a select or a table cell. */
export const ACCESS_LABEL: Record<KeyAccess, string> = {
  full: "Full access",
  read: "Read-only",
  custom: "Custom",
}

/** What a level of access explains under its name. */
export const ACCESS_HINT: Record<KeyAccess, string> = {
  full: "Read and write where possible",
  read: "Read everything, change nothing",
  custom: "Pick resource by resource",
}

/** The levels a resource offers (all three unless it says otherwise). */
export const levelsOf = (resource: ApiScope): readonly ScopeLevel[] =>
  resource.levels ?? ["none", "read", "write"]

/** The scopes of Full access (write where a resource allows it) or Read-only. */
export function accessScopes(
  access: Exclude<KeyAccess, "custom">,
  resources: readonly ApiScope[] = KEY_RESOURCES,
): KeyScopes {
  return Object.fromEntries(
    resources.map((resource) => [
      resource.id,
      access === "full" && levelsOf(resource).includes("write") ? "write" : "read",
    ]),
  )
}

/** Whether scopes are exactly Full access, Read-only, or something custom. */
export function accessOf(
  scopes: KeyScopes,
  resources: readonly ApiScope[] = KEY_RESOURCES,
): KeyAccess {
  const same = (other: KeyScopes) =>
    resources.every((resource) => (scopes[resource.id] ?? "none") === other[resource.id])
  if (same(accessScopes("full", resources))) return "full"
  if (same(accessScopes("read", resources))) return "read"
  return "custom"
}

/** The resource ids a key can change and those it can only read, in resource order. */
export function scopeGroups(
  scopes: KeyScopes,
  resources: readonly ApiScope[] = KEY_RESOURCES,
): { write: string[]; read: string[]; none: string[] } {
  const groups = { write: [] as string[], read: [] as string[], none: [] as string[] }
  for (const resource of resources) groups[scopes[resource.id] ?? "none"].push(resource.id)
  return groups
}

/** How many resources a key reaches at all. */
export const scopeCount = (scopes: KeyScopes, resources: readonly ApiScope[] = KEY_RESOURCES) =>
  resources.filter((resource) => (scopes[resource.id] ?? "none") !== "none").length
