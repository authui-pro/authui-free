"use client"

import { useId, useState, type FormEvent } from "react"

import { Loader2Icon, ChevronRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { cn } from "@/lib/utils"

import { KeyCardServerIsoArt } from "../illustrations/key-card-server-iso-art"
import { KeySafeInkArt } from "../illustrations/key-safe-ink-art"
import { apiErrorMessage, isApiError } from "../api-kit/api-error"
import { formatDate } from "../api-kit/format"
import { Note } from "../api-kit/note"
import { EnvBadge } from "../api-kit/status-badge"
import { linearSteps, Stepper } from "../api-kit/stepper"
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
import { RevealKeyBody } from "../api-keys-kit/reveal-once"
import { ScopeMatrix } from "../api-keys-kit/scope-matrix"
import { accessOf, accessScopes, KEY_RESOURCES } from "../api-keys-kit/scopes"
import { ChoiceSelect } from "../prefs-kit/choice-select"

// Copyright (c) 2026 AuthUI · first-key-wizard 1.0.0 · MIT License · https://authui.pro/license

/** What the wizard sends to your backend when the person creates the key. */
export interface FirstKeyValues {
  name: string
  environment: Environment
  /** Days until it expires; null = never. */
  expiresInDays: number | null
  access: KeyAccess
  scopes: KeyScopes
}

export interface FirstKeyWizardProps {
  /** Makes the key. Resolve with it (the only time `secret` exists) or an `ApiError`. */
  onCreate: (values: FirstKeyValues) => ApiResult<CreatedApiKey>
  /** The last step's button ("Go to API keys"), with the stored key (no secret). */
  onDone: (key: ApiKey) => void
  doneLabel?: string
  /** Owners and admins only (default true): members start with test keys. */
  canCreateLive?: boolean
  defaultValues?: Partial<Pick<FirstKeyValues, "name" | "environment" | "expiresInDays">>
  /** The resources of your API (default `KEY_RESOURCES`). */
  resources?: readonly ApiScope[]
  /** The environment variable of the .env file. */
  envVar?: string
  /** Unix seconds (default the clock): expiry dates count from it. */
  now?: number
  /** BCP 47 locale, default "en-US". */
  locale?: string
}

const DEFAULT_ENV: Environment = "test"

const EXPIRY_DAYS: readonly (number | null)[] = [30, 90, 365, null]

const STEPS = ["Details", "Access", "Copy key"]
const TOTAL = STEPS.length

/** The stepper at `step` (1-based). */
function Steps({ step }: { step: number }) {
  return (
    <Stepper
      steps={linearSteps(STEPS, step - 1)}
      shown={step - 1}
      filled={step}
      mark
      caption="below"
    />
  )
}

const MODES: readonly { value: Environment; hint: string }[] = [
  { value: "test", hint: "Test data only" },
  { value: "live", hint: "Real customers" },
]

/**
 * A first API key in steps: name, Test or Live and expiry; what it may reach, resource by
 * resource; then the key shown once (grouped for reading, Copy, Download .env) and "I've saved my
 * key" before leaving. Starts in test mode, so nothing real can break.
 */
export function FirstKeyWizard({
  canCreateLive = true,
  resources = KEY_RESOURCES,
  doneLabel = "Go to API keys",
  locale = "en-US",
  ...props
}: FirstKeyWizardProps) {
  const id = useId()
  const defaults = props.defaultValues ?? {}
  const now = useNow(props.now)
  const [step, setStep] = useState(1)
  const form = useCreateKey({
    defaultName: defaults.name,
    defaultEnvironment: defaults.environment ?? DEFAULT_ENV,
    canCreateLive,
    defaultDays: defaults.expiresInDays === undefined ? 30 : defaults.expiresInDays,
  })
  const { days, environment, created, pending } = form
  const [scopes, setScopes] = useState<KeyScopes>(() => accessScopes("full", resources))

  const expiryChoices = EXPIRY_DAYS.map((value) => ({
    value: value === null ? "never" : String(value),
    label:
      value === null
        ? "Never"
        : `${String(value)} days · ${formatDate(now + value * 86400, { locale })}`,
  }))

  function create() {
    void form.run(async () => {
      const access = accessOf(scopes, resources)
      const keyScopes = scopes
      const result = await props.onCreate({
        name: form.trimmed,
        environment,
        expiresInDays: days,
        access,
        scopes: keyScopes,
      })
      if (isApiError(result)) {
        // A name problem is fixed on the first step.
        if (result.code === "name_taken" || result.field === "name") setStep(1)
        return result
      }
      form.setCreated(result)
      setStep(TOTAL)
    })
  }

  function next(event: FormEvent) {
    event.preventDefault()
    if (!form.trimmed) return
    form.setError(null)
    setStep(2)
  }

  const alert = form.formError && (
    <Note tone="bad" colored role="alert">
      {apiErrorMessage(form.formError)}
    </Note>
  )

  const spinner = pending && (
    <Loader2Icon className="animate-spin" />
  )

  return (
    <section className="bg-card text-card-foreground grid w-full max-w-[480px] gap-4 rounded-xl border p-6 text-sm shadow-xs">
      {step === 1 && (
        <form onSubmit={next} className="grid gap-4">
          <Steps step={1} />
          <KeyCardServerIsoArt className="max-w-full justify-self-center" />
          <div className="grid justify-items-center gap-1.5 text-center">
            <h2 className="text-xl font-semibold tracking-tight">Create your first API key</h2>
            <p className="text-muted-foreground text-balance">
              Start in test mode. Test keys only see test data, so nothing real can break.
            </p>
          </div>
          <KeyNameField
            id={`${id}-name`}
            value={form.name}
            onChange={form.changeName}
            error={form.nameError}
            placeholder="My first key"
          />
          <div className="grid gap-2">
            <Label id={`${id}-mode`}>Mode</Label>
            <RadioGroup
              value={environment}
              onValueChange={(value) => form.setEnvironment(value as Environment)}
              aria-labelledby={`${id}-mode`}
              className="grid gap-2 sm:grid-cols-2"
            >
              {MODES.map((mode) => {
                const off = mode.value === "live" && !canCreateLive
                return (
                  <Label
                    key={mode.value}
                    htmlFor={`${id}-mode-${mode.value}`}
                    className={cn(
                      "flex cursor-pointer items-start gap-2 rounded-lg border p-3 font-normal",
                      environment === mode.value && "border-primary ring-primary ring-1",
                      off && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <RadioGroupItem
                      id={`${id}-mode-${mode.value}`}
                      value={mode.value}
                      disabled={off}
                      className="mt-0.5"
                    />
                    <span className="grid justify-items-start gap-1.5">
                      <EnvBadge environment={mode.value} />
                      <span className="text-muted-foreground text-[13px]">
                        {off ? "Owners and admins only" : mode.hint}
                      </span>
                    </span>
                  </Label>
                )
              })}
            </RadioGroup>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-expiry`}>Expires</Label>
            <ChoiceSelect
              id={`${id}-expiry`}
              value={days === null ? "never" : String(days)}
              choices={expiryChoices}
              onValueChange={(value) => form.setDays(value === "never" ? null : Number(value))}
            />
          </div>
          {alert}
          <div className="grid gap-2">
            <Button type="submit" disabled={!form.trimmed || pending} className="w-full">
              {spinner}
              Continue
              <ChevronRightIcon />
            </Button>
            <p className="text-muted-foreground text-center text-[13px]">
              Next: choose what it can access
            </p>
          </div>
        </form>
      )}
      {step === 2 && (
        <div className="grid gap-4">
          <Steps step={2} />
          <div className="grid gap-1">
            <h2 className="text-lg font-semibold tracking-tight">Choose what it can access</h2>
            <p className="text-muted-foreground">
              Write includes read. Narrow keys limit the damage if one leaks.
            </p>
          </div>
          <ScopeMatrix value={scopes} onChange={setScopes} resources={resources} />
          {alert}
          <div className="flex justify-between gap-2">
            <Button variant="outline" onClick={() => setStep(1)} disabled={pending}>
              Back
            </Button>
            <Button
              onClick={create}
              disabled={pending || Object.values(scopes).every((level) => level === "none")}
            >
              {spinner}
              Create key
            </Button>
          </div>
        </div>
      )}
      {step === TOTAL && created && (
        <>
          <Steps step={TOTAL} />
          <RevealKeyBody
            apiKey={created}
            picture={<KeySafeInkArt className="max-w-full" />}
            download
            facts
            envVar={props.envVar}
            locale={locale}
            doneLabel={doneLabel}
            onDone={() => {
              props.onDone(withoutSecret(created))
              form.setCreated(null)
            }}
          />
        </>
      )}
    </section>
  )
}
