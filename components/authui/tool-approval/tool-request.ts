/** What a tool acts on: picks its icon. */
// Copyright (c) 2026 AuthUI · shared file 388b9c58 · MIT License · https://authui.pro/license

export type ToolKind = "message" | "file" | "email" | "delete" | "data"

/** A choice for a field Edit shows as a select (“#leadership · 8 members”). */
export interface ToolFieldOption {
  value: string
  label: string
  /** Muted text on the right of the option (“8 members”). */
  hint?: string
  /** Said in Edit's description once this option is picked (“visible to 8 members”). */
  note?: string
}

/** One argument the tool gets. */
export interface ToolField {
  name: string
  value: string
  /** The label in Edit; default `name`. */
  label?: string
  /** Whether the parameters table shows it (default true). */
  shown?: boolean
  /** How Edit changes it: a text field, a text area or a select of `options`; leave out to keep it fixed. */
  edit?: "text" | "textarea" | "select"
  options?: readonly ToolFieldOption[]
}

/** What the result will look like. */
export type ToolPreview =
  | { type: "message"; channel: string; text: string }
  | { type: "file"; name: string; meta?: string }
  | { type: "diff"; lines: readonly { change?: "add" | "remove"; text: string }[] }

/** A tool call an agent waits on: what it does, why, with what. */
export interface ToolRequest {
  id: string
  /** The tool's name (`post_message`). */
  tool: string
  kind?: ToolKind
  /** What running it does (“Posts the weekly report to #growth in Team chat.”). */
  summary: string
  /** A short line for a collapsed row (“to team@example.com · 10:40”). */
  detail?: string
  /** The risk in a few words (“Visible to 32 people”, “Can't be undone”). */
  risk?: string
  /** Red for what can't be undone, amber otherwise. */
  riskTone?: "warning" | "danger"
  /** Why the agent wants it, one line. */
  reason?: string
  fields?: readonly ToolField[]
  preview?: ToolPreview
  /** The approve button's label; default “Approve”. */
  approveLabel?: string
  /** What the extra approval is: “Always allow” (default) or “Allow for this run” (delete_* tools). */
  allowScope?: "always" | "run"
  /** Where an “Always allow” can be undone (“Connectors”). */
  allowHint?: string
  /** Edit's description; default “Change what Assistant sends, then approve it.” */
  editDescription?: string
}

/** How far an approval goes: this call, this tool from now on, or the rest of this run. */
export type ApprovalScope = "once" | "always" | "run"

/** What a person approved: the scope and the arguments (as edited). */
export interface ToolDecision {
  scope: ApprovalScope
  input: Record<string, string>
}

/** What your backend says after a decision; each part is optional. */
export interface ToolResult {
  /** The headline (“q3-board-deck.pdf was deleted”). */
  title?: string
  /** A sentence about it (the assistant's answer, what happens next). */
  text?: string
  /** A short line for the tool's result row (“#growth · posted”). */
  summary?: string
  /** When it was decided, already formatted (“10:43”); default now. */
  at?: string
}

/** A decision on a request, as the block shows it afterwards. */
export interface ToolOutcome extends ToolResult {
  requestId: string
  tool: string
  approved: boolean
  scope?: ApprovalScope
  /** Who decided (“Jordan Doe”). */
  by?: string
  /** The arguments it ran with (as edited). */
  input?: Record<string, string>
}

/** The arguments, as `{ name: value }`. */
export const inputOf = (request: ToolRequest): Record<string, string> =>
  Object.fromEntries((request.fields ?? []).map((field) => [field.name, field.value]))

/** “run” for delete_* tools (never “always”), else what the request says. */
export const allowScopeOf = (request: ToolRequest) =>
  request.allowScope ?? (request.tool.startsWith("delete_") ? "run" : "always")

/** “10:43”, now. */
export const clockNow = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })

/** “Approved by Jordan Doe · 10:43”. */
export const decidedLine = (outcome: ToolOutcome) =>
  `${outcome.approved ? (outcome.scope === "run" ? "Allowed" : "Approved") : "Denied"}${
    outcome.by ? ` by ${outcome.by}` : ""
  }${outcome.at ? ` · ${outcome.at}` : ""}`
