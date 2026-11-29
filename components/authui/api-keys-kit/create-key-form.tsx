"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import type { ApiError } from "../api-kit/api-error"
import { ErrorText } from "../api-kit/error-text"
import type { ApiKey, CreatedApiKey, Environment } from "../api-kit/types"
import { useApiAction } from "../api-kit/use-api-action"

// Copyright (c) 2026 AuthUI · shared file d26cf7f7 · MIT License · https://authui.pro/license

/**
 * The state a create-key form shares: name, Test or Live (members can't pick Live), expiry in
 * days (null = never), the pending create and its error, and the new key once created. A name
 * already in `existingNames`, or an error about the name, is `nameError`; any other error is
 * `formError`.
 */
export function useCreateKey({
  defaultName = "",
  defaultEnvironment,
  canCreateLive,
  defaultDays,
  existingNames = [],
}: {
  defaultName?: string
  defaultEnvironment: Environment
  canCreateLive: boolean
  defaultDays: number | null
  existingNames?: readonly string[]
}) {
  const [name, setName] = useState(defaultName)
  const [environment, setEnvironment] = useState<Environment>(
    canCreateLive ? defaultEnvironment : "test",
  )
  const [days, setDays] = useState<number | null>(defaultDays)
  const [created, setCreated] = useState<CreatedApiKey | null>(null)
  const { pending, error, setError, run } = useApiAction()

  const trimmed = name.trim()
  const taken = existingNames.includes(trimmed)
  const nameError: ApiError | null = taken
    ? { code: "name_taken" }
    : error && (error.field === "name" || error.code === "name_taken")
      ? error
      : null
  const formError = error && error !== nameError ? error : null

  return {
    name,
    /** Changes the name and clears the error. */
    changeName: (next: string) => {
      setName(next)
      setError(null)
    },
    setName,
    trimmed,
    taken,
    environment,
    setEnvironment,
    days,
    setDays,
    created,
    setCreated,
    pending,
    error,
    setError,
    nameError,
    formError,
    run,
  }
}

/** The stored key: everything but the secret, which leaves memory with the reveal. */
export function withoutSecret({ secret, ...key }: CreatedApiKey): ApiKey {
  void secret
  return key
}

/** The key's Name field with its error under it. */
export function KeyNameField({
  id,
  value,
  onChange,
  error,
  placeholder,
  autoFocus,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  error: ApiError | null
  placeholder?: string
  autoFocus?: boolean
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>Name</Label>
      <Input
        id={id}
        value={value}
        maxLength={64}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== null}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      <ErrorText id={`${id}-error`} error={error} />
    </div>
  )
}
