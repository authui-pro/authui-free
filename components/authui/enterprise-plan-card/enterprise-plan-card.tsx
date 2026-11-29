"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

import { billingErrorMessage, type BillingError } from "../billing-kit/billing-error"
import { PricingIcon } from "../billing-pricing-kit/pricing-icon"
import { Spinner } from "../billing-pricing-kit/pricing-parts"
import { ChoiceSelect } from "../prefs-kit/choice-select"
import {
  COMPANY_SIZES,
  type ContactRequest,
  type ContactResult,
  type SentRequest,
} from "./contact-types"
import { RequestSent } from "./request-sent"

// Copyright (c) 2026 AuthUI · enterprise-plan-card 1.0.0 · MIT License · https://authui.pro/license

export type { ContactRequest, ContactResult, SentRequest } from "./contact-types"

/** The plan the card stands for. */
export interface EnterprisePlan {
  name: string
  description: string
  /** "Custom", or a price you write out. */
  price: string
  /** Next to the price: "annual contract". */
  note?: string
  /** The badge in the corner: "For 51+ people". */
  audience?: string
}

export interface EnterprisePlanCardProps {
  /** Stores the lead (your backend emails your team); returns the request reference. */
  onSubmit: (request: ContactRequest) => ContactResult
  /** Values the form starts with. */
  defaultValues?: Partial<ContactRequest>
  plan?: EnterprisePlan
  /** What the plan adds, one line each. */
  benefits?: readonly string[]
  /** Your mark in the card's corner. */
  logo?: ReactNode
  /** How soon your team answers: "1 business day". */
  replyTime?: string
  /** A request already sent (e.g. after a reload): the confirmation shows at once. */
  defaultSent?: SentRequest | null
  /** "Back to pricing" on the confirmation; none without it. */
  onBack?: () => void
  locale?: string
}

const PLAN: EnterprisePlan = {
  name: "Enterprise",
  description: "Security, control and support for larger teams.",
  price: "Custom",
  note: "annual contract",
  audience: "For 51+ people",
}

const BENEFITS: readonly string[] = [
  "SCIM provisioning and enforced SSO",
  "99.9% SLA and a security review",
  "Audit log for 1 year, with export",
  "Invoice billing and volume pricing",
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FIELD =
  "border-background/25 bg-background/10 text-background placeholder:text-background/70 dark:bg-background/10 focus-visible:border-background focus-visible:ring-background/30"

function isError(result: unknown): result is BillingError {
  return typeof result === "object" && result !== null && "code" in result
}

/**
 * The Enterprise plan as an inverted card (dark on a light page, light on a dark one) for the
 * last pricing column: the plan, its price and a short lead form in place.
 * Sending it shows Request sent with a summary and the reference.
 */
export function EnterprisePlanCard({
  onSubmit,
  defaultValues,
  plan = PLAN,
  benefits = BENEFITS,
  logo,
  replyTime = "1 business day",
  defaultSent = null,
  onBack,
  locale,
}: EnterprisePlanCardProps) {
  const id = useId()
  const [values, setValues] = useState<ContactRequest>({
    size: "51–200",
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
        locale={locale}
      />
    )

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-foreground text-background grid w-full max-w-sm gap-6 rounded-2xl p-7 text-sm shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className="bg-background/15 grid size-9 place-items-center rounded-lg [&_svg]:size-5"
        >
          {logo ?? <PricingIcon name="building" />}
        </span>
        {plan.audience && (
          <Badge variant="outline" className="border-background/30 text-background rounded-md">
            {plan.audience}
          </Badge>
        )}
      </div>
      <div className="grid gap-1">
        <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
          {plan.name}
        </h2>
        <p className="text-background/75">{plan.description}</p>
      </div>
      <p className="flex items-baseline gap-2">
        <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
        {plan.note && <span className="text-background/75">{plan.note}</span>}
      </p>
      <ul className="grid gap-2.5">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex items-start gap-2.5">
            <PricingIcon name="check" className="text-background/75 mt-0.5 size-4 flex-none" />
            {benefit}
          </li>
        ))}
      </ul>
      <form
        noValidate
        onSubmit={(event) => void submit(event)}
        className="border-background/20 grid gap-4 border-t pt-6"
      >
        <div className="grid gap-2">
          <Label htmlFor={`${id}-email`} className="sr-only">
            Work email
          </Label>
          <div className="relative">
            <PricingIcon
              name="mail"
              className="text-background/70 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            />
            <Input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              placeholder="Work email"
              value={values.email}
              onChange={(event) => set("email", event.target.value)}
              aria-invalid={emailError !== null}
              aria-describedby={emailError ? `${id}-email-error` : undefined}
              className={cn("pl-9", FIELD)}
            />
          </div>
          {emailError && (
            <p id={`${id}-email-error`} className="text-background text-sm">
              {emailError}
            </p>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:[&>*:only-child]:col-span-2">
          <div className="grid gap-2">
            <Label htmlFor={`${id}-company`} className="sr-only">
              Company
            </Label>
            <Input
              id={`${id}-company`}
              autoComplete="organization"
              placeholder="Company"
              value={values.company ?? ""}
              onChange={(event) => set("company", event.target.value)}
              className={FIELD}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-size`} className="sr-only">
              Company size
            </Label>
            <ChoiceSelect
              id={`${id}-size`}
              value={values.size ?? "51–200"}
              choices={COMPANY_SIZES.map((size) => ({ value: size, label: size }))}
              onValueChange={(size) => set("size", size)}
              className={cn("sm:w-36", FIELD)}
            />
          </div>
        </div>
        {error && (
          <p role="alert" className="bg-background/15 text-background rounded-md px-3 py-2">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={pending}
          className="bg-background text-foreground hover:bg-background/90 w-full"
        >
          {pending && <Spinner />}
          Talk to sales
          <PricingIcon name="arrowRight" className="size-4" />
        </Button>
      </form>
    </section>
  )
}
