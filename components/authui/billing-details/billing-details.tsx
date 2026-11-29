"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { CheckIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { BlankInvoicePencilInkArt } from "../illustrations/blank-invoice-pencil-ink-art"
import { VatVerifiedShieldGlassArt } from "../illustrations/vat-verified-shield-glass-art"
import type { BillingError } from "../billing-kit/billing-error"
import { ReadOnlyFooter, ViewOnlyBadge } from "../billing-payments-kit/billing-card"
import { BillingCardFooter } from "../billing-payments-kit/billing-card"
import { ActionError, BillingCard, BillingCardHeader } from "../billing-payments-kit/billing-card"
import { useBillingAction } from "../billing-payments-kit/use-billing-action"
import { ChoiceSelect, type Choice } from "../prefs-kit/choice-select"
import { checkTaxId, normalizeTaxId } from "./tax-id"

// Copyright (c) 2026 AuthUI · billing-details 1.0.0 · MIT License · https://authui.pro/license

/** What invoices show. Empty strings for parts a setup doesn't ask for. */
export interface BillingDetailsValues {
  /** Buying as a business: invoices carry the company and the tax ID. */
  business: boolean
  company: string
  email: string
  /** ISO 3166 code, e.g. "DE". */
  country: string
  line1: string
  postalCode: string
  city: string
  /** EU VAT number without spaces, e.g. "DE123456789". */
  taxId: string
}

/** What the VAT register says a number belongs to: "Example Inc.", "Berlin". */
export interface TaxIdMatch {
  name: string
  place?: string
}

export interface BillingDetailsProps {
  /** The saved details; `null` when nothing is saved yet. */
  details: BillingDetailsValues | null
  /** Saves the details. Return a `BillingError` to show it. */
  onSave: (values: BillingDetailsValues) => Promise<void | BillingError>
  /**
   * Looks the number up in the EU VAT register (your backend asks it). Resolve with whom it
   * belongs to, or `{ code: "invalid_tax_id" }`.
   */
  onVerifyTaxId: (taxId: string) => Promise<TaxIdMatch | BillingError>
  /** The register's answer for the saved number, if it was checked. */
  taxIdMatch?: TaxIdMatch
  /** The tax line invoices will show, e.g. { label: "VAT 19% (DE)", note: "We're a German company, so VAT applies." }. */
  vat?: { label: string; note?: string }
  /** Draft values over the saved ones at first (tests and previews). */
  defaultValues?: Partial<BillingDetailsValues>
  /** Starts on the verified screen (tests and previews). */
  defaultVerified?: boolean
  /** Countries to pick from; default a short list. */
  countries?: readonly Choice[]
  /** A note in the footer, e.g. "Last changed Nov 2, 2026 by Jordan Doe". */
  lastChanged?: string
  /** False for members: the details show as text with "Ask …" instead of the form. */
  canManage?: boolean
  /** Who manages billing, e.g. "Jordan Doe". */
  billingContact?: string
  /** Asks the billing contact (members only). */
  onAskOwner?: () => void
  className?: string
}

const COUNTRIES: readonly Choice[] = [
  { value: "DE", label: "Germany" },
  { value: "AT", label: "Austria" },
  { value: "FR", label: "France" },
  { value: "NL", label: "Netherlands" },
  { value: "ES", label: "Spain" },
  { value: "IT", label: "Italy" },
  { value: "GB", label: "United Kingdom" },
  { value: "US", label: "United States" },
]

const EMPTY: BillingDetailsValues = {
  business: true,
  company: "",
  email: "",
  country: "DE",
  line1: "",
  postalCode: "",
  city: "",
  taxId: "",
}

/** A form row's label and field, with an optional note under it. */
function Field({
  id,
  label,
  aside,
  children,
  className,
}: {
  id: string
  label: string
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      {children}
    </div>
  )
}

/**
 * The details every invoice shows: buying as a business, company, billing email, address and an
 * EU VAT number checked before it is saved (its format, and in the VAT register when you pass
 * `onVerifyTaxId`).
 */
export function BillingDetails(props: BillingDetailsProps) {
  const id = useId()
  const canManage = props.canManage ?? true
  const contact = props.billingContact ?? "the owner"
  const saved = props.details
  const [draft, setDraft] = useState<BillingDetailsValues>({
    ...EMPTY,
    ...saved,
    ...props.defaultValues,
  })
  const [editing, setEditing] = useState(saved !== null || props.defaultValues !== undefined)
  const { pending, error, run } = useBillingAction()
  const [match, setMatch] = useState<TaxIdMatch | undefined>(props.taxIdMatch)
  const [verified, setVerified] = useState(props.defaultVerified ?? false)
  const set = (patch: Partial<BillingDetailsValues>) => setDraft((now) => ({ ...now, ...patch }))
  const countries = props.countries ?? COUNTRIES

  const business = draft.business
  const tax = checkTaxId(draft.taxId)
  const taxOk = !business || tax.valid || draft.taxId.trim() === ""
  const showTaxError = !tax.valid && !tax.empty
  let taxNote: ReactNode = null
  if (match && tax.valid)
    taxNote = (
      <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
        <CheckIcon className="size-3.5 flex-none" />
        Valid · matches {[match.name, match.place].filter(Boolean).join(", ")}
      </span>
    )

  async function save() {
    const values: BillingDetailsValues = {
      ...draft,
      business,
      taxId: business ? normalizeTaxId(draft.taxId) : "",
    }
    const ok = await run("save", async () => {
      if (values.taxId !== "" && values.taxId !== saved?.taxId) {
        const found = await props.onVerifyTaxId(values.taxId)
        if ("code" in found) return found
        setMatch(found)
      }
      return props.onSave(values)
    })
    if (!ok) return
    if (values.taxId !== "") setVerified(true)
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (taxOk && pending === null) void save()
  }

  const fields = (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-4 rounded-lg border px-3.5 py-3">
        <div className="grid">
          <Label htmlFor={`${id}-business`}>Buying as a business</Label>
          <span className="text-muted-foreground text-[13px]">
            Adds the company name and tax ID to invoices
          </span>
        </div>
        <Switch
          id={`${id}-business`}
          checked={draft.business}
          onCheckedChange={(business) => set({ business })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {business && (
          <Field id={`${id}-company`} label="Company name">
            <Input
              id={`${id}-company`}
              autoComplete="organization"
              value={draft.company}
              onChange={(event) => set({ company: event.target.value })}
            />
          </Field>
        )}
        <Field id={`${id}-email`} label="Billing email">
          <Input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            value={draft.email}
            onChange={(event) => set({ email: event.target.value })}
          />
        </Field>
      </div>
      <p className="text-muted-foreground -mb-1.5 text-[13px] font-medium">Address</p>
      <Field id={`${id}-country`} label="Country">
        <ChoiceSelect
          id={`${id}-country`}
          value={draft.country}
          choices={countries}
          onValueChange={(country) => set({ country })}
        />
      </Field>
      <Field id={`${id}-line1`} label="Street and house number">
        <Input
          id={`${id}-line1`}
          autoComplete="address-line1"
          value={draft.line1}
          onChange={(event) => set({ line1: event.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
        <Field id={`${id}-postal`} label="Postal code">
          <Input
            id={`${id}-postal`}
            autoComplete="postal-code"
            value={draft.postalCode}
            onChange={(event) => set({ postalCode: event.target.value })}
            className="tabular-nums"
          />
        </Field>
        <Field id={`${id}-city`} label="City">
          <Input
            id={`${id}-city`}
            autoComplete="address-level2"
            value={draft.city}
            onChange={(event) => set({ city: event.target.value })}
          />
        </Field>
      </div>
      {business && (
        <>
          <p className="text-muted-foreground -mb-1.5 text-[13px] font-medium">Tax</p>
          <Field
            id={`${id}-tax`}
            label="VAT number"
            aside={
              showTaxError &&
              tax.count && (
                <span className="text-destructive text-xs tabular-nums">{tax.count}</span>
              )
            }
          >
            <div className="flex">
              <span className="bg-muted flex h-9 items-center rounded-l-md border border-r-0 px-2.5 text-sm whitespace-nowrap">
                EU VAT
              </span>
              <Input
                id={`${id}-tax`}
                value={draft.taxId}
                placeholder="DE123456789"
                aria-invalid={showTaxError || undefined}
                aria-describedby={`${id}-tax-note`}
                onChange={(event) => {
                  set({ taxId: event.target.value })
                  setMatch(undefined)
                }}
                className="rounded-l-none font-mono"
              />
            </div>
            <p id={`${id}-tax-note`} className="text-[13px]">
              {showTaxError ? <span className="text-destructive">{tax.message}</span> : taxNote}
            </p>
          </Field>
          {showTaxError && tax.format && (
            <div className="bg-muted/50 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg px-3 py-2.5 text-[13px]">
              <span className="text-muted-foreground">Format</span>
              <code className="font-mono">{tax.format.example}</code>
              <span className="text-muted-foreground">Country</span>
              <span className="font-medium">{tax.format.country} (from prefix)</span>
            </div>
          )}
        </>
      )}
      {error && <ActionError>{error.message}</ActionError>}
    </div>
  )

  const submitLabel = pending === "save" ? "Checking…" : "Verify and save"

  if (!canManage)
    return (
      <BillingCard labelledBy={`${id}-title`} className={props.className}>
        <BillingCardHeader
          id={`${id}-title`}
          title="Billing details"
          description="Shown on invoices."
          aside={<ViewOnlyBadge />}
        />
        <dl className="grid gap-2 px-6 pb-6">
          {[
            ["Company", saved?.business ? saved.company : ""],
            ["Billing email", saved?.email],
            [
              "Address",
              saved &&
                [saved.line1, `${saved.postalCode} ${saved.city}`.trim()]
                  .filter(Boolean)
                  .join(", "),
            ],
            ["VAT number", saved?.business ? saved.taxId : ""],
          ]
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          {!saved && <p className="text-muted-foreground">No billing details yet.</p>}
        </dl>
        <ReadOnlyFooter contact={contact} onAsk={props.onAskOwner} />
      </BillingCard>
    )

  if (verified) {
    const address = [draft.line1, `${draft.postalCode} ${draft.city}`.trim()]
    address.push(countries.find((country) => country.value === draft.country)?.label ?? "")
    const success = (
      <div className="grid justify-items-center gap-5 p-8 text-center">
        <VatVerifiedShieldGlassArt className="max-w-full" />
        <div className="grid gap-1.5">
          <h2 className="text-lg font-semibold">VAT ID verified</h2>
          <p className="text-muted-foreground text-balance">
            {`${normalizeTaxId(draft.taxId)} is registered to ${(match?.name ?? draft.company).replace(/\.$/, "")}. `}
            It now appears on your invoices.
          </p>
        </div>
        <dl className="bg-muted/50 grid w-full gap-2 rounded-lg p-4 text-left">
          {draft.company && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Company</dt>
              <dd className="text-right">{draft.company}</dd>
            </div>
          )}
          {address.some(Boolean) && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Address</dt>
              <dd className="text-right">{address.filter(Boolean).join(", ")}</dd>
            </div>
          )}
          {props.vat && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="text-right tabular-nums">{props.vat.label}</dd>
            </div>
          )}
        </dl>
        {props.vat?.note && (
          <p className="text-muted-foreground -mt-2 text-[13px]">{props.vat.note}</p>
        )}
        <Button type="button" className="w-full" onClick={() => setVerified(false)}>
          Done
        </Button>
      </div>
    )
    return <BillingCard className={cn("max-w-[28rem]", props.className)}>{success}</BillingCard>
  }

  if (!editing)
    return (
      <BillingCard labelledBy={`${id}-title`} className={cn("max-w-[28rem]", props.className)}>
        <div className="grid justify-items-center gap-5 p-8 text-center">
          <BlankInvoicePencilInkArt className="max-w-full" />
          <div className="grid gap-1.5">
            <h2 id={`${id}-title`} className="text-lg font-semibold">
              No billing details yet
            </h2>
            <p className="text-muted-foreground text-balance">
              Add your company name, address and VAT ID. They appear on every new invoice.
            </p>
          </div>
          <Button type="button" onClick={() => setEditing(true)}>
            <PlusIcon />
            Add billing details
          </Button>
        </div>
      </BillingCard>
    )

  return (
    <BillingCard labelledBy={`${id}-title`} className={props.className}>
      <form onSubmit={onSubmit}>
        <BillingCardHeader
          id={`${id}-title`}
          title="Billing details"
          description="Shown on invoices. Changes apply to new invoices only."
          className="pb-0"
        />
        <div className="p-6">{fields}</div>
        <BillingCardFooter status={props.lastChanged}>
          <Button
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={() => setDraft({ ...EMPTY, ...saved })}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={!taxOk || pending !== null}>
            {submitLabel}
          </Button>
        </BillingCardFooter>
      </form>
    </BillingCard>
  )
}
