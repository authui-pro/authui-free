import { cn } from "@/lib/utils"

import { aiErrorMessage, type AiError } from "./ai-error"

// Copyright (c) 2026 AuthUI · shared file 7734a50d · MIT License · https://authui.pro/license

/**
 * A failed action's sentence under a form or a button row (`role="alert"`, red, 13px): an
 * `AiError` shows its message or the sentence for its code, a string shows as it is, `null`
 * renders nothing.
 */
export function ErrorText({
  error,
  id,
  className,
}: {
  error: AiError | string | null | undefined
  /** For `aria-describedby` on the field it explains. */
  id?: string
  className?: string
}) {
  if (!error) return null
  return (
    <p
      id={id}
      role="alert"
      className={cn("m-0 text-[13px] text-red-700 dark:text-red-400", className)}
    >
      {typeof error === "string" ? error : aiErrorMessage(error)}
    </p>
  )
}
