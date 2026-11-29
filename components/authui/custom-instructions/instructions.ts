/** What the assistant reads before every new chat. */
// Copyright (c) 2026 AuthUI · shared file 2dac1448 · MIT License · https://authui.pro/license

export interface CustomInstructions {
  /** "What should Assistant know about you?" */
  about: string
  /** "How should Assistant respond?" */
  style: string
  /** Apply to new chats: off keeps the text without using it. */
  enabled: boolean
}

/** A line to add to a field: `label` on the chip, `text` what is added. */
export interface InstructionExample {
  id: string
  label: string
  text: string
}

/** The longest a field may be, in characters. */
export const INSTRUCTIONS_MAX = 1500

export const EMPTY_INSTRUCTIONS: CustomInstructions = { about: "", style: "", enabled: true }

/** "116 / 1,500". */
export const countOf = (value: string, max = INSTRUCTIONS_MAX) =>
  `${value.length.toLocaleString("en-US")} / ${max.toLocaleString("en-US")}`

const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[.!?]+$/, "")
    .trim()

/** Whether a field already says what an example adds (case and final period aside). */
export const usesExample = (value: string, example: InstructionExample) =>
  value.toLowerCase().includes(words(example.text))

/** The field with an example's text added as a new sentence, cut at `max`. */
export function addExample(value: string, example: InstructionExample, max = INSTRUCTIONS_MAX) {
  const base = value.trimEnd()
  return `${base}${base ? " " : ""}${example.text}`.slice(0, max)
}
