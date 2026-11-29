/** A choice of how long chat history is kept. */
// Copyright (c) 2026 AuthUI · shared file 9180eeb3 · MIT License · https://authui.pro/license

export interface RetentionChoice {
  days: number
  label: string
}

/** The retention choices (those over the workspace's limit show disabled). */
export const RETENTION_CHOICES: readonly RetentionChoice[] = [
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 365, label: "1 year" },
]

/** Who set a workspace policy: "Example Inc." and "Sam Lee". */
export interface WorkspacePolicy {
  /** The workspace (organization) name. */
  workspaceName?: string
  /** The owner or admin who set it. */
  adminName?: string
}

/** The person's chats: how many, how many pinned. */
export interface ChatCounts {
  count: number
  pinned: number
}

/** What goes into an export. */
export interface ExportSelection {
  chats: boolean
  memory: boolean
  files: boolean
}

/** A finished export, ready to download. */
export interface ExportFile {
  name: string
  /** "2.1 MB" */
  size: string
  /** "Dec 5" */
  expires: string
}

/** "Example Inc." / "your workspace". */
export const workspaceOf = (policy: WorkspacePolicy) => policy.workspaceName ?? "your workspace"

/** "Off for Example Inc. · set by Sam Lee". */
export function lockedLine(policy: WorkspacePolicy) {
  const by = policy.adminName ? ` · set by ${policy.adminName}` : ""
  return `Off for ${workspaceOf(policy)}${by}`
}

/** "Up to 90 days (Example Inc. limit, set by Sam Lee)". */
export function limitLine(policy: WorkspacePolicy, limitDays: number) {
  const by = policy.adminName ? `, set by ${policy.adminName}` : ""
  return `Up to ${labelOf(limitDays)} (${workspaceOf(policy)} limit${by})`
}

/** "90 days" / "1 year" for a number of days. */
export function labelOf(days: number) {
  return (
    RETENTION_CHOICES.find((choice) => choice.days === days)?.label ??
    `${String(days)} ${days === 1 ? "day" : "days"}`
  )
}

/** "5 conversations" / "1 conversation". */
export const conversations = (count: number) =>
  `${String(count)} ${count === 1 ? "conversation" : "conversations"}`
