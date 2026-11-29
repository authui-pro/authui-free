/** A model the person can pick in the prompt input. */
// Copyright (c) 2026 AuthUI · shared file 61664539 · MIT License · https://authui.pro/license

export interface AssistantModel {
  id: string
  name: string
  /** Credits one message costs. */
  credits: number
  /** The plan that has it, when the person's plan doesn't (it shows disabled): "Team". */
  plan?: string
}

/** The models (credits per message, flat). */
export const ASSISTANT_MODELS: readonly AssistantModel[] = [
  { id: "atlas-mini", name: "Atlas Mini", credits: 1 },
  { id: "atlas", name: "Atlas", credits: 4 },
  { id: "atlas-vision", name: "Atlas Vision", credits: 4 },
  { id: "atlas-reasoning", name: "Atlas Reasoning", credits: 8, plan: "Team" },
]

/** Where the block is: asking for consent, or the empty chat after it. */
export type ConsentView = "consent" | "ready"

/** Who sees what: names for the copy. */
export interface ConsentCopy {
  /** Your product's name: "An AI helper built into Example App". */
  appName?: string
  /** Your assistant's name. */
  assistantName?: string
  /** The workspace whose settings apply: "Not used to train models (Example Inc. setting)". */
  workspaceName?: string
  /** The owner or admin who turned AI on: "Turned on by Sam Lee". */
  adminName?: string
  /** How long chats are kept, in days (the privacy summary). */
  retentionDays?: number
}

/** A line of the "what it uses" list: used, or a promise that it isn't. */
export interface DataUse {
  text: string
  used: boolean
}

/** What the assistant uses and that it doesn't train models. */
export function dataUses({ assistantName = "Assistant", workspaceName }: ConsentCopy): DataUse[] {
  return [
    { text: `Messages and files you send to ${assistantName}`, used: true },
    { text: "The page you're on and records you can already see", used: true },
    {
      text: `Not used to train models${workspaceName ? ` (${workspaceName} setting)` : ""}`,
      used: false,
    },
  ]
}

/** "Example App" / "the app". */
export const appOf = ({ appName }: ConsentCopy) => appName ?? "the app"

/** The accuracy notice. */
export const accuracyNote = ({ assistantName = "Assistant" }: ConsentCopy) =>
  `${assistantName} can make mistakes. Check important info.`
