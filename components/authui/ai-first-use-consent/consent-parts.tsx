"use client"

import { useId, useState, type ReactNode } from "react"

import { MessageSquareTextIcon, PencilIcon, HandIcon, CheckIcon, ShieldCheckIcon, InfoIcon, ExternalLinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { appOf, type ConsentCopy, type DataUse } from "./consent"

// Copyright (c) 2026 AuthUI · shared file c16a6b38 · MIT License · https://authui.pro/license

/** A capability's icon on a neutral tile: answers, drafts, acts with approval. */
export function CapabilityIcon({
  kind,
  className,
}: {
  kind: "ask" | "draft" | "approve"
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-muted text-muted-foreground grid size-8 shrink-0 place-items-center rounded-md [&_svg]:size-4",
        className,
      )}
    >
      {kind === "ask" ? (
        <MessageSquareTextIcon />
      ) : kind === "draft" ? (
        <PencilIcon />
      ) : (
        <HandIcon />
      )}
    </span>
  )
}

/** One line with a check (used) or a green shield (a promise it isn't). */
export function DataUseItem({ use, icon }: { use: DataUse; icon?: ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-[13px] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
      {icon ??
        (use.used ? (
          <span className="text-muted-foreground contents">
            <CheckIcon />
          </span>
        ) : (
          <span className="contents text-emerald-700 dark:text-emerald-400">
            <ShieldCheckIcon />
          </span>
        ))}
      <span>{use.text}</span>
    </li>
  )
}

/** The data list: what the assistant uses, and that it doesn't train models. */
export function DataUseList({ uses, className }: { uses: readonly DataUse[]; className?: string }) {
  return (
    <ul className={cn("m-0 grid list-none gap-2 p-0", className)}>
      {uses.map((use) => (
        <DataUseItem key={use.text} use={use} />
      ))}
    </ul>
  )
}

/** The amber "can make mistakes" notice. */
export function AccuracyNote({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200 [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
      <InfoIcon />
      <span>{children}</span>
    </p>
  )
}

const LINK = "font-medium underline underline-offset-4 hover:text-foreground"

/** A short summary in a popover behind a link-styled button, with Got it and the full text. */
function SummaryLink({
  label,
  title,
  lines,
  more,
  url,
  className,
}: {
  label: ReactNode
  title: string
  lines: readonly DataUse[]
  more: string
  url?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={cn(LINK, className)}>
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent className="grid w-80 gap-3 text-left">
        <p className="m-0 text-sm font-semibold">{title}</p>
        <ul className="m-0 grid list-none gap-2 p-0">
          {lines.map((line) => (
            <DataUseItem key={line.text} use={line} />
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3">
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className={cn(LINK, "inline-flex items-center gap-1 text-[13px] [&_svg]:size-3.5")}
            >
              {more}
              <ExternalLinkIcon />
            </a>
          ) : (
            <span />
          )}
          <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
            Got it
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** "AI terms": the terms in short (a popover), with a link to the full text. */
export function TermsLink({
  copy,
  url,
  children = "AI terms",
  className,
}: {
  copy: ConsentCopy
  url?: string
  children?: ReactNode
  className?: string
}) {
  const assistant = copy.assistantName ?? "Assistant"
  return (
    <SummaryLink
      label={children}
      title="AI terms, in short"
      lines={[
        { text: `You own what you write and what ${assistant} drafts for you.`, used: true },
        { text: "Check answers before you rely on them.", used: true },
        {
          text: `Don't use ${assistant} for anything ${appOf(copy)}'s terms forbid.`,
          used: true,
        },
      ]}
      more="Read the full AI terms"
      url={url}
      className={className}
    />
  )
}

/** "Privacy policy": how chats are kept, in short (a popover), with a link to the policy. */
export function PrivacyLink({
  copy,
  url,
  children = "Privacy policy",
  className,
}: {
  copy: ConsentCopy
  url?: string
  children?: ReactNode
  className?: string
}) {
  const by = copy.adminName ? `, set by ${copy.adminName}` : ""
  const kept =
    copy.retentionDays === undefined
      ? []
      : [
          {
            text: `Chats are kept up to ${String(copy.retentionDays)} days${
              copy.workspaceName ? ` (${copy.workspaceName} limit${by})` : ""
            }.`,
            used: true,
          },
        ]
  return (
    <SummaryLink
      label={children}
      title="Privacy, in short"
      lines={[
        ...kept,
        {
          text: `Not used to train models${copy.workspaceName ? ` (${copy.workspaceName} setting)` : ""}.`,
          used: false,
        },
      ]}
      more="Read the privacy policy"
      url={url}
      className={className}
    />
  )
}

/**
 * "I agree to the AI terms (and Privacy policy)": the checkbox Start chatting waits for; the
 * links open the summaries.
 */
export function AgreeCheckbox({
  checked,
  onCheckedChange,
  copy,
  termsUrl,
  privacyUrl,
  privacy = true,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  copy: ConsentCopy
  termsUrl?: string
  privacyUrl?: string
  /** Whether the label names the privacy policy too. */
  privacy?: boolean
}) {
  const id = useId()
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
      <Label htmlFor={id} className="flex-wrap gap-1 font-normal">
        I agree to the <TermsLink copy={copy} url={termsUrl} />
        {privacy && (
          <>
            {" "}
            and <PrivacyLink copy={copy} url={privacyUrl} />
          </>
        )}
      </Label>
    </div>
  )
}
