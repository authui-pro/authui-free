import { cn } from "@/lib/utils"

import { apiErrorMessage, type ApiError } from "./api-error"
import { TONE_TEXT } from "./tones"

// Copyright (c) 2026 AuthUI · shared file 102e2752 · MIT License · https://authui.pro/license

/**
 * A failed action's sentence under a form or a button row (`role="alert"`, red, 13px): an
 * `ApiError` shows its message or the sentence for its code, a string shows as it is, `null`
 * renders nothing.
 */
export function ErrorText({
  error,
  id,
  className,
}: {
  error: ApiError | string | null | undefined
  /** For `aria-describedby` on the field it explains. */
  id?: string
  className?: string
}) {
  if (!error) return null
  return (
    <p id={id} role="alert" className={cn("m-0 text-[13px]", TONE_TEXT.bad, className)}>
      {typeof error === "string" ? error : apiErrorMessage(error)}
    </p>
  )
}
