"use client"

import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"

// Copyright (c) 2026 AuthUI · shared file 0a0c8bd6 · MIT License · https://authui.pro/license

const PATTERNS = {
  digits: "^[0-9]+$",
  alphanumeric: "^[a-zA-Z0-9]+$",
} as const

/**
 * The one-time code boxes every auth step uses: joined slots, split 3 + 3 for a 6-digit code
 * (or one group), digits or letters, filled from an SMS/email suggestion (`one-time-code`).
 * Calls `onComplete` when the last box is filled, so a step can submit without a click.
 */
export function CodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  group = "split",
  pattern = "digits",
  disabled,
  invalid,
  autoFocus = true,
  label = `${String(length)}-character code`,
  pasteTransformer,
}: {
  value: string
  onChange: (value: string) => void
  /** Called with the whole code once every box is filled. */
  onComplete?: (value: string) => void
  length?: number
  /** "split": two halves with a dash (6 → 3 + 3); "none": one row. */
  group?: "split" | "none"
  pattern?: keyof typeof PATTERNS
  disabled?: boolean
  invalid?: boolean
  autoFocus?: boolean
  label?: string
  /** Cleans pasted text before it fills the boxes (e.g. "wdjb-mjht" → "WDJBMJHT"). */
  pasteTransformer?: (pasted: string) => string
}) {
  const half = group === "split" && length % 2 === 0 ? length / 2 : length
  const slots = (from: number, to: number) =>
    Array.from({ length: to - from }, (_, index) => (
      <InputOTPSlot key={from + index} index={from + index} />
    ))
  return (
    <InputOTP
      maxLength={length}
      value={value}
      onChange={(next) => {
        onChange(next)
        if (next.length === length) onComplete?.(next)
      }}
      pattern={PATTERNS[pattern]}
      inputMode={pattern === "digits" ? "numeric" : "text"}
      autoComplete="one-time-code"
      disabled={disabled}
      autoFocus={autoFocus}
      aria-label={label}
      aria-invalid={invalid ? true : undefined}
      pasteTransformer={pasteTransformer}
    >
      <InputOTPGroup>{slots(0, half)}</InputOTPGroup>
      {half < length && (
        <>
          <InputOTPSeparator />
          <InputOTPGroup>{slots(half, length)}</InputOTPGroup>
        </>
      )}
    </InputOTP>
  )
}
