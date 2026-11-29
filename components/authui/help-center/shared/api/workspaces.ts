/** What a workspace's plan promises: reply time, support hours (UTC), urgent cover, chat. */
// Copyright (c) 2026 AuthUI · shared file dba77ada · MIT License · https://authui.pro/license

export interface SupportPlan {
  /** "Team plan". */
  name: string
  /** First reply within this, in support hours ("1 hour"); `replyShort` for tight spots ("1 h"). */
  reply: string
  replyShort: string
  /** Support hours in UTC (8–20) on `days` ("Mon–Fri"): show them with `supportHours`. */
  hours: { fromUtc: number; toUtc: number; days: string }
  /** Urgent requests are answered around the clock. */
  urgent247: boolean
  /** Live chat answers within this ("2 min"). */
  chatReply: string
}

const TEAM_SUPPORT: SupportPlan = {
  name: "Team plan",
  reply: "1 hour",
  replyShort: "1 h",
  hours: { fromUtc: 8, toUtc: 20, days: "Mon–Fri" },
  urgent247: true,
  chatReply: "2 min",
}

const PRO_SUPPORT: SupportPlan = {
  name: "Pro plan",
  reply: "1 business day",
  replyShort: "1 day",
  hours: { fromUtc: 8, toUtc: 20, days: "Mon–Fri" },
  urgent247: false,
  chatReply: "5 min",
}

/** A workspace the user belongs to; `tone` colors its letter tile, `support` is its plan's. */
export interface Workspace {
  id: string
  name: string
  initials: string
  /** The plan's name ("Team plan"), the same as `support.name`. */
  plan: string
  role: string
  tone: "green" | "amber"
  support: SupportPlan
}

/**
 * The workspace the user is signed in to at first. The one picked now comes from
 * `useHelpCenterWorkspace()` (entities/workspace): read that in components.
 */
export const CURRENT_WORKSPACE: Workspace = {
  id: "example-labs",
  name: "Example Labs",
  initials: "EL",
  plan: TEAM_SUPPORT.name,
  role: "Owner",
  tone: "green",
  support: TEAM_SUPPORT,
}

/** The user's workspaces, the current one first. */
export const WORKSPACES: readonly Workspace[] = [
  CURRENT_WORKSPACE,
  {
    id: "northwind",
    name: "Northwind",
    initials: "NW",
    plan: PRO_SUPPORT.name,
    role: "Member",
    tone: "amber",
    support: PRO_SUPPORT,
  },
]

/** The first workspace's support plan (server pages; client ones read the picked workspace's). */
export const SUPPORT_PLAN: SupportPlan = CURRENT_WORKSPACE.support
