"use client"

import { useState } from "react"

// Copyright (c) 2026 AuthUI · shared file 6688466b · MIT License · https://authui.pro/license

/**
 * A form's messages per field: `message(field)` is the line under a field (or nothing), and
 * `invalid(field)` the attributes that tie the field to it (`aria-invalid`, `aria-describedby`),
 * so a screen reader reads the message with the field; `failed(field)` whether it has one. `id` is
 * the form's `useId()`.
 */
export function useFieldErrors(id: string) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const message = (field: string) =>
    errors[field] && (
      <p id={`${id}-${field}-error`} className="text-destructive text-sm">
        {errors[field]}
      </p>
    )
  const invalid = (field: string) =>
    errors[field] ? { "aria-invalid": true, "aria-describedby": `${id}-${field}-error` } : {}
  const failed = (field: string) => Boolean(errors[field])
  return { errors, setErrors, message, invalid, failed }
}
