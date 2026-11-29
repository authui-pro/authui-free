"use client"

import { useId, useState, type FormEvent } from "react"

import { PlusIcon, Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { cn } from "@/lib/utils"

import { KeyOnceGlassArt } from "../illustrations/key-once-glass-art"
import { apiErrorMessage, isApiError } from "../api-kit/api-error"
import { formatDate } from "../api-kit/format"
import { Note } from "../api-kit/note"
import { EnvBadge, InlineCode } from "../api-kit/status-badge"
import type {
  ApiKey,
  ApiScope,
  CreatedApiKey,
  Environment,
  KeyAccess,
  KeyScopes,
} from "../api-kit/types"
import type { ApiResult } from "../api-kit/use-api-action"
import { useNow } from "../api-kit/use-now"
import { KeyNameField, useCreateKey, withoutSecret } from "../api-keys-kit/create-key-form"
import { EnvSnippet, RevealKeyDialog } from "../api-keys-kit/reveal-once"
import { ScopeMatrix } from "../api-keys-kit/scope-matrix"
import { ACCESS_LABEL, accessScopes, KEY_RESOURCES, scopeGroups } from "../api-keys-kit/scopes"
import { ChoiceSelect } from "../prefs-kit/choice-select"

// Copyright (c) 2026 AuthUI · create-api-key 1.0.0 · MIT License · https://authui.pro/license

/** What the dialog sends to your backend. */
export interface CreateApiKeyValues {
  name: string
  environment: Environment
  /** Days until it expires; null = never. */
  expiresInDays: number | null
  access: KeyAccess
  /** Read / write per resource (also for Full access and Read-only, spelled out). */
  scopes: KeyScopes
}

export interface CreateApiKeyProps {
  /** Makes the key. Resolve with it (the only time the full `secret` exists) or an `ApiError`. */
  onCreate: (values: CreateApiKeyValues) => ApiResult<CreatedApiKey>
  /** After the person saved the new key and pressed Done (the secret is gone by then). */
  onCreated?: (key: ApiKey) => void
  /** Open state; left out, the block shows its own Create key button. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Names already used: a duplicate is caught before sending. */
  existingNames?: readonly string[]
  /** Owners and admins only: members can make test keys (default true). */
  canCreateLive?: boolean
  /** Keys the account has, and how many it may have: at the limit, Create is off. */
  keyCount?: number
  keyLimit?: number
  /** The form filled in at first. */
  defaultValues?: Partial<
    Pick<CreateApiKeyValues, "name" | "environment" | "access"> & { expiresInDays: number | null }
  >
  /** The resources of your API (default `KEY_RESOURCES`). */
  resources?: readonly ApiScope[]
  /** Unix seconds (default the clock): the expiry date counts from it. */
  now?: number
  /** BCP 47 locale, default "en-US". */
  locale?: string
}

const DEFAULT_ENV: Environment = "test"

const EXPIRY: readonly { days: number | null; label: string }[] = [
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: null, label: "Never" },
]

const ACCESS_CHOICES = [
  { value: "full", label: ACCESS_LABEL.full },
  { value: "read", label: ACCESS_LABEL.read },
  { value: "custom", label: "Custom…" },
]

/**
 * A "Create key" button and its dialog: name, Test or Live, expiry, access (Full, Read-only or
 * Custom per resource) with the scopes it covers. A duplicate name, live keys for members and the
 * key limit are caught before sending. The new key then shows once, in a dialog that only closes
 * after "I've saved my key".
 */
export function CreateApiKey({
  existingNames = [],
  canCreateLive = true,
  resources = KEY_RESOURCES,
  ...props
}: CreateApiKeyProps) {
  const id = useId()
  const defaults = props.defaultValues ?? {}
  const [ownOpen, setOwnOpen] = useState(false)
  const open = props.open ?? ownOpen
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    props.onOpenChange?.(next)
  }
  const form = useCreateKey({
    defaultName: defaults.name,
    defaultEnvironment: defaults.environment ?? DEFAULT_ENV,
    canCreateLive,
    defaultDays: defaults.expiresInDays === undefined ? 90 : defaults.expiresInDays,
    existingNames,
  })
  const { environment, created, pending, trimmed, taken } = form
  const { days, setDays } = form
  const [access, setAccess] = useState<KeyAccess>(defaults.access ?? "full")
  const [custom, setCustom] = useState<KeyScopes>(() => accessScopes("read", resources))

  const atLimit = props.keyLimit !== undefined && (props.keyCount ?? 0) >= props.keyLimit
  const scopes = access === "custom" ? custom : accessScopes(access, resources)
  const groups = scopeGroups(scopes, resources)
  const now = useNow(props.now)
  const locale = props.locale ?? "en-US"

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!trimmed || taken || atLimit || pending) return
    void form.run(async () => {
      const result = await props.onCreate({
        name: trimmed,
        environment,
        expiresInDays: days,
        access,
        scopes,
      })
      if (isApiError(result)) return result
      setOpen(false)
      form.setCreated(result)
      form.setName("")
    })
  }

  return (
    <>
      {props.open === undefined && (
        <Button onClick={() => setOpen(true)}>
          <PlusIcon />
          Create key
        </Button>
      )}
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (pending) return
          if (!next) form.setError(null)
          setOpen(next)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={submit} className="grid min-w-0 gap-4">
            <DialogHeader>
              <DialogTitle>Create API key</DialogTitle>
              <DialogDescription>
                You&apos;ll see the full key once, right after you create it.
              </DialogDescription>
            </DialogHeader>
            <KeyNameField
              id={`${id}-name`}
              value={form.name}
              onChange={form.changeName}
              error={form.nameError}
              placeholder="Billing worker"
              autoFocus
            />
            <div className="grid gap-2">
              <Label id={`${id}-mode`}>Mode</Label>
              <Tabs
                value={environment}
                onValueChange={(value) => form.setEnvironment(value as Environment)}
              >
                <TabsList aria-labelledby={`${id}-mode`} className="w-full">
                  <TabsTrigger value="test">
                    <EnvBadge environment="test" />
                  </TabsTrigger>
                  <TabsTrigger value="live" disabled={!canCreateLive}>
                    <EnvBadge environment="live" className={cn(!canCreateLive && "grayscale")} />
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <p className="text-muted-foreground text-[13px]">
                {!canCreateLive
                  ? "Only owners and admins can create live keys."
                  : environment === "live"
                    ? "Live: touches real data."
                    : "Test: only sees test data."}
              </p>
            </div>
            <div className="grid gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <Label id={`${id}-expiry`}>Expires</Label>
                <span className="text-muted-foreground text-[13px] tabular-nums">
                  {days === null
                    ? "Never expires"
                    : `${String(days)} days · ${formatDate(now + days * 86400, { locale })}`}
                </span>
              </div>
              <RadioGroup
                value={days === null ? "never" : String(days)}
                onValueChange={(value) => setDays(value === "never" ? null : Number(value))}
                aria-labelledby={`${id}-expiry`}
                className="grid grid-cols-3 gap-2"
              >
                {EXPIRY.map((option) => {
                  const value = option.days === null ? "never" : String(option.days)
                  const on = (days === null ? "never" : String(days)) === value
                  return (
                    <Label
                      key={value}
                      htmlFor={`${id}-expiry-${value}`}
                      className={cn(
                        "border-input flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border px-2 font-normal",
                        on && "border-primary ring-primary font-medium ring-1",
                      )}
                    >
                      <RadioGroupItem id={`${id}-expiry-${value}`} value={value} />
                      {option.label}
                    </Label>
                  )
                })}
              </RadioGroup>
            </div>
            <div className="grid min-w-0 gap-2">
              <Label htmlFor={`${id}-access`}>Access</Label>
              <ChoiceSelect
                id={`${id}-access`}
                value={access}
                choices={ACCESS_CHOICES}
                onValueChange={(value) => setAccess(value as KeyAccess)}
              />
              {access === "custom" ? (
                <ScopeMatrix value={custom} onChange={setCustom} resources={resources} />
              ) : (
                <ScopeSummary write={groups.write} read={groups.read} />
              )}
            </div>
            {(atLimit || form.formError) && (
              <Note tone="bad" colored role="alert">
                {atLimit
                  ? `You've reached ${String(props.keyLimit)} keys. Revoke one you don't use to create another.`
                  : form.formError && apiErrorMessage(form.formError)}
              </Note>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending || !trimmed || taken || atLimit}>
                {pending && (
                  <Loader2Icon className="animate-spin" />
                )}
                Create key
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <RevealKeyDialog
        apiKey={created}
        open={created !== null}
        picture={<KeyOnceGlassArt className="max-w-full" />}
        onDone={() => {
          if (created) props.onCreated?.(withoutSecret(created))
          form.setCreated(null)
        }}
      >
        <EnvSnippet />
      </RevealKeyDialog>
    </>
  )
}

/** "Read & write: users projects …" / "Read only: events audit_logs" with a 96px label column. */
function ScopeSummary({ write, read }: { write: readonly string[]; read: readonly string[] }) {
  const rows = [
    ["Read & write:", write],
    ["Read only:", read],
  ] as const
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] items-start gap-2 rounded-lg border p-3 text-[13px]">
      {rows.map(([label, ids]) =>
        ids.length === 0 ? null : (
          <div key={label} className="contents">
            <span className="text-muted-foreground leading-5">{label}</span>
            <span className="flex flex-wrap items-center gap-1.5">
              {ids.map((scope) => (
                <InlineCode key={scope}>{scope}</InlineCode>
              ))}
            </span>
          </div>
        ),
      )}
    </div>
  )
}
