import type { Role } from "./types"

// Copyright (c) 2026 AuthUI · shared file fd24ee2a · MIT License · https://authui.pro/license

/** What each role is called and can do (role pickers, badges, permission hints). */
export interface RoleMeta {
  label: string
  /** One line under the name in a role menu. */
  description: string
  /** What it can do, for a "what this role can do" list. */
  can: readonly string[]
}

export const ROLES: Record<Role, RoleMeta> = {
  owner: {
    label: "Owner",
    description: "Full control, billing, delete the organization",
    can: ["Everything an admin can", "Manage billing and the plan", "Delete the organization"],
  },
  admin: {
    label: "Admin",
    description: "Manage members, teams and SSO",
    can: ["Invite and remove members", "Manage teams and roles", "Set up SSO and domains"],
  },
  member: {
    label: "Member",
    description: "Use the app, create projects",
    can: ["Create and edit projects", "Join open teams", "Invite guests to their projects"],
  },
  billing: {
    label: "Billing",
    description: "Invoices and payment only",
    can: ["See invoices", "Update the payment method", "Change billing details"],
  },
  viewer: {
    label: "Viewer",
    description: "Read only",
    can: ["See projects they're added to", "Comment where allowed"],
  },
  guest: {
    label: "Guest",
    description: "External, only shared projects, doesn't take a seat",
    can: ["See only projects shared with them", "Access ends on a set date"],
  },
}

/**
 * Roles you can give a seat member in a role menu, in order. Owner isn't one: ownership moves
 * with Transfer ownership; a member can't become a guest (remove, then invite as a guest).
 */
export const ASSIGNABLE_ROLES: readonly Role[] = ["admin", "member", "billing", "viewer"]

/** "Admin". */
export const roleLabel = (role: Role) => ROLES[role].label
