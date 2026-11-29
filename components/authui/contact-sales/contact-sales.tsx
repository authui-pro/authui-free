"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

import { EnterpriseSheetSceneArt } from "../illustrations/enterprise-sheet-scene-art"
import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { PricingIcon } from "../billing-pricing-kit/pricing-icon"
import { Spinner } from "../billing-pricing-kit/pricing-parts"
import { ChoiceSelect } from "../prefs-kit/choice-select"
import {
  COMPANY_SIZES,
  type Benefit,
  type ContactRequest,
  type ContactResult,
  type SentRequest,
} from "./contact-types"
import { RequestSent } from "./request-sent"

// Copyright (c) 2026 AuthUI · contact-sales 1.0.0 · MIT License · https://authui.pro/license

export type { Benefit, ContactRequest, ContactResult, SentRequest } from "./contact-types"

export interface ContactSalesProps {
  /** Stores the lead (your backend emails your team); returns the request reference. */
  onSubmit: (request: ContactRequest) => ContactResult
  /** Values the form starts with. */
  defaultValues?: Partial<ContactRequest>
  title?: ReactNode
  description?: ReactNode
  /** How soon your team answers: "1 business day". */
  replyTime?: string
  /** What Enterprise adds, one line each. */
  benefits?: readonly Benefit[]
  /** A request already sent (e.g. after a reload): the confirmation shows at once. */
  defaultSent?: SentRequest | null
  /** "Back to pricing" on the confirmation; none without it. */
  onBack?: () => void
  /** "Book a call now" on the confirmation (your scheduling link); none without it. */
  onBookCall?: () => void
  locale?: string
}

const BENEFITS: readonly Benefit[] = [
  {
    icon: "key",
    title: "SCIM provisioning and enforced SSO",
    description: "Members come and go with your identity provider.",
  },
  { icon: "shield", title: "99.9% SLA", description: "Plus a security review and DPA." },
  {
    icon: "file",
    title: "Invoice billing",
    description: "Annual contract, pay by bank transfer.",
  },
  {
    icon: "support",
    title: "Dedicated support",
    description: "A named contact, 4-hour response.",
  },
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isError(result: unknown): result is BillingError {
  return typeof result === "object" && result !== null && "code" in result
}

/**
 * Talk to sales: a short lead form for Enterprise
 * with what the plan adds
 * and a Request sent confirmation with what happens next.
 */
export function ContactSales({
  onSubmit,
  defaultValues,
  title = "Talk to sales",
  description,
  replyTime = "1 business day",
  benefits = BENEFITS,
  defaultSent = null,
  onBack,
  onBookCall,
  locale,
}: ContactSalesProps) {
  const id = useId()
  const [values, setValues] = useState<ContactRequest>({
    size: "2–20",
    ...defaultValues,
    email: defaultValues?.email ?? "",
  })
  const [pending, setPending] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<SentRequest | null>(defaultSent)
  const set = (key: keyof ContactRequest, value: string) =>
    setValues((current) => ({ ...current, [key]: value }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const email = values.email.trim()
    if (!EMAIL.test(email)) {
      setEmailError("Enter your work email, like you@example.com.")
      return
    }
    setEmailError(null)
    setError(null)
    setPending(true)
    const request: ContactRequest = { ...values, email }
    try {
      const result = await onSubmit(request)
      if (isError(result)) {
        setError(billingErrorMessage(result))
        return
      }
      setSent({
        request,
        sentAt: Math.floor(Date.now() / 1000),
        reference: (result as { reference?: string } | undefined)?.reference,
      })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : billingErrorMessage({ code: "unknown" }))
    } finally {
      setPending(false)
    }
  }

  if (sent)
    return (
      <RequestSent
        sent={sent}
        replyTime={replyTime}
        onBack={onBack}
        onBookCall={onBookCall}
        locale={locale}
      />
    )

  const form = (
    <form noValidate onSubmit={(event) => void submit(event)} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-email`}>Work email</Label>
        <Input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(event) => set("email", event.target.value)}
          aria-invalid={emailError !== null}
          aria-describedby={emailError ? `${id}-email-error` : undefined}
        />
        {emailError && (
          <p id={`${id}-email-error`} className="text-destructive text-sm">
            {emailError}
          </p>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:[&>*:only-child]:col-span-2">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-company`}>Company</Label>
          <Input
            id={`${id}-company`}
            autoComplete="organization"
            placeholder="Company"
            value={values.company ?? ""}
            onChange={(event) => set("company", event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-size`}>Company size</Label>
          <ChoiceSelect
            id={`${id}-size`}
            value={values.size ?? "2–20"}
            choices={COMPANY_SIZES.map((size) => ({ value: size, label: size }))}
            onValueChange={(size) => set("size", size)}
            className="sm:w-44"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-needs`}>
          What do you need? <span className="text-muted-foreground font-normal">optional</span>
        </Label>
        <Textarea
          id={`${id}-needs`}
          rows={3}
          placeholder="Team size, SSO, contract terms…"
          value={values.needs ?? ""}
          onChange={(event) => set("needs", event.target.value)}
          className="min-h-20 resize-none"
        />
      </div>
      {error && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        {pending && <Spinner />}
        Talk to sales
      </Button>
      <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <PricingIcon name="lock" className="size-3.5 flex-none" />
        We only use this to reply to you. No newsletter.
      </p>
    </form>
  )

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground grid w-full max-w-[720px] overflow-hidden rounded-xl border text-sm shadow-sm md:grid-cols-[280px_1fr]"
    >
      <div className="bg-muted/50 order-last grid min-w-0 content-start gap-5 border-t p-6 md:order-none md:border-t-0 md:border-r">
        <div
          aria-hidden="true"
          className="hidden place-items-center overflow-hidden rounded-xl border p-3.5 min-[400px]:grid"
        >
          <EnterpriseSheetSceneArt className="w-full [&_svg]:h-auto [&_svg]:w-full" />
        </div>
        <div className="grid gap-2">
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase">
            <PricingIcon name="building" className="size-3.5" />
            Enterprise
          </p>
          <h3 className="text-lg leading-snug font-semibold">
            Built for security reviews and scale
          </h3>
        </div>
        <ul className="grid gap-3">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="flex items-start gap-2.5">
              <PricingIcon
                name={benefit.icon ?? "check"}
                className="text-muted-foreground mt-0.5 size-4 flex-none"
              />
              <span className="grid gap-0.5">
                <span className="font-medium">{benefit.title}</span>
                {benefit.description && (
                  <span className="text-muted-foreground">{benefit.description}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid content-start gap-5 p-6 md:p-7">
        <div className="grid gap-1.5">
          <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <p className="text-muted-foreground">
            {description ?? `Tell us about your team. We reply within ${replyTime}.`}
          </p>
        </div>
        {form}
      </div>
    </section>
  )
}
