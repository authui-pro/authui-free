/** An example prompt: the pill shows `label`, sending it asks `prompt`. */
// Copyright (c) 2026 AuthUI · shared file a9ea9f40 · MIT License · https://authui.pro/license

export interface PromptSuggestion {
  label: string
  prompt: string
}

/** The picture on a capability row. */
export type CapabilityIcon = "docs" | "search" | "write" | "files" | "approve" | "eye" | "lock"

/** One thing the assistant can do (or a promise it keeps), as a row. */
export interface Capability {
  icon: CapabilityIcon
  title: string
  description?: string
}

/** What someone sends to the assistant: text and, from the prompt input, files. */
export interface AskMessage {
  text: string
  files: { filename?: string; mediaType: string; url: string }[]
}

/** A rating of the first answer. */
export type AnswerRating = "good" | "bad"

/** The chat panel's example prompts. */
export const CHAT_SUGGESTIONS: readonly PromptSuggestion[] = [
  {
    label: "Summarize churn",
    prompt: "Summarize churn reasons from last quarter’s cancellation surveys",
  },
  { label: "Draft an email", prompt: "Draft a welcome email for new Pro customers" },
  { label: "Compare plans", prompt: "Compare plans" },
]

/** “Good morning, Jordan” (UTC hours of `now`). */
export function greetingFor(now: Date, userName?: string): string {
  const hour = now.getUTCHours()
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"
  return userName ? `Good ${part}, ${userName}` : `Good ${part}`
}

/** “Assistant can make mistakes. Check important info.” */
export const disclaimerFor = (assistantName: string) =>
  `${assistantName} can make mistakes. Check important info.`
