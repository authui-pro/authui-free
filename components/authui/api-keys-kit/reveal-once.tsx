"use client"

import { useId, useState, type ReactNode } from "react"

import { BookOpenIcon, DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

import { cn } from "@/lib/utils"

import { CodeBlock } from "../api-kit/code-block"
import { CopyButton } from "../api-kit/copy"
import { formatDate } from "../api-kit/format"
import { Note } from "../api-kit/note"
import { SecretField, SecretGroups } from "../api-kit/secret-field"
import { ApiBadge, EnvBadge } from "../api-kit/status-badge"
import type { CreatedApiKey } from "../api-kit/types"
import { ACCESS_LABEL } from "./scopes"

// Copyright (c) 2026 AuthUI · shared file 503112e7 · MIT License · https://authui.pro/license

/** The environment variable the snippets and the .env file use. */
export const ENV_VAR = "EXAMPLE_API_KEY"

/**
 * The .env line to paste the key into. It shows a placeholder, never the key: the key itself is
 * copied from its field, so it doesn't end up in a second clipboard entry by accident.
 */
export function EnvSnippet({
  variable = ENV_VAR,
  comment = "Example App",
  className,
}: {
  variable?: string
  /** The comment line above it: your product's name. */
  comment?: string
  className?: string
}) {
  return (
    <CodeBlock
      title=".env"
      language="shell"
      code={`# ${comment}\n${variable}=<paste key>`}
      wrap
      label=".env file"
      className={className}
    />
  )
}

/** Saves `variable=secret` as a `.env` file in the browser (nothing is sent anywhere). */
export function downloadEnv(secret: string, variable = ENV_VAR) {
  const url = URL.createObjectURL(new Blob([`${variable}=${secret}\n`], { type: "text/plain" }))
  const link = document.createElement("a")
  link.href = url
  link.download = ".env"
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

/** "I've saved my key": the box that unlocks Done. */
function SavedCheck({
  checked,
  onCheckedChange,
  className,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  className?: string
}) {
  const id = useId()
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Checkbox id={id} checked={checked} onCheckedChange={(c) => onCheckedChange(c === true)} />
      <Label htmlFor={id} className="text-sm font-normal">
        I&apos;ve saved my key
      </Label>
    </div>
  )
}

/** "We won't show this key again." in the warning tone. */
export function OnceWarning({ className }: { className?: string }) {
  return (
    <Note tone="warn" colored title="We won't show this key again." className={className}>
      If you lose it, roll it or create a new one.
    </Note>
  )
}

/**
 * The one moment a new key exists in full, as a dialog that can't be dismissed: no ×, Escape and
 * clicks outside do nothing; Done closes it (after "I've saved my key" when `confirm`). Drop the
 * key from your state in `onDone`: it can't be shown again. Also used after Roll ("Save your new
 * key"). `children` sit under the key: a .env line (`EnvSnippet`), a first request…
 */
export function RevealKeyDialog({
  apiKey,
  open,
  onDone,
  title = "Save your API key",
  description,
  picture,
  align = "center",
  keyLabel = false,
  warning = true,
  confirm = true,
  docsHref,
  children,
}: {
  /** The new key; the only time `secret` is around. */
  apiKey: CreatedApiKey | null
  open: boolean
  onDone: () => void
  title?: string
  description?: ReactNode
  /** A picture over the title. */
  picture?: ReactNode
  /** Title block centred under a large picture, or left with a small one. */
  align?: "center" | "start"
  /** The key's name and mode above the field ("My first key · Test"). */
  keyLabel?: boolean
  /** "We won't show this key again." under the key. */
  warning?: boolean
  /** "I've saved my key" must be ticked before Done. */
  confirm?: boolean
  /** A Docs link beside Done. */
  docsHref?: string
  children?: ReactNode
}) {
  const [saved, setSaved] = useState(false)
  const canClose = !confirm || saved
  const done = () => {
    if (!canClose) return
    setSaved(false)
    onDone()
  }
  return (
    // Escape and outside clicks ask to close: ignored, only Done closes.
    <Dialog open={open && apiKey !== null} onOpenChange={() => undefined}>
      <DialogContent showCloseButton={false} className="gap-4 sm:max-w-md">
        <DialogHeader className={cn(align === "center" && "items-center text-center")}>
          {picture && (
            <div className={cn("mb-1 flex", align === "center" && "justify-center")}>{picture}</div>
          )}
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={cn(align === "center" && "text-balance")}>
            {description ?? (
              <>
                Copy the key for{" "}
                <b className="text-foreground font-medium">{apiKey?.name ?? "your key"}</b> and
                store it in your secret manager.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        {apiKey && (
          <div className="grid min-w-0 gap-2">
            {keyLabel && (
              <p className="flex items-center gap-2 text-sm font-medium">
                {apiKey.name}
                <EnvBadge environment={apiKey.environment} />
              </p>
            )}
            <SecretField value={apiKey.secret} label={`API key ${apiKey.name}`} stack />
          </div>
        )}
        {children}
        {warning && <OnceWarning />}
        {confirm && <SavedCheck checked={saved} onCheckedChange={setSaved} />}
        {docsHref ? (
          <DialogFooter className="items-center sm:justify-between">
            <a
              href={docsHref}
              className="hover:bg-muted inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium [&_svg]:size-4"
            >
              <BookOpenIcon />
              Docs
            </a>
            <Button onClick={done} disabled={!canClose}>
              Done
            </Button>
          </DialogFooter>
        ) : (
          <div className="grid gap-1.5">
            <Button onClick={done} disabled={!canClose} className="w-full">
              Done
            </Button>
            {!canClose && (
              <p className="text-muted-foreground text-center text-[13px]">
                Tick the box to close this window.
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

/**
 * The same moment as the body of a card (the last step of a setup): the key in groups for
 * reading, Copy key, optional Download .env and facts (mode, access, expiry), "I've saved my key"
 * and the button that leaves. Put it in your own card; `children` sit under the key.
 */
export function RevealKeyBody({
  apiKey,
  onDone,
  doneLabel = "Go to API keys",
  title = "Your key is ready",
  description = "This is the only time you'll see the whole key. Store it in your secret manager.",
  picture,
  download = false,
  facts = false,
  confirm = true,
  defaultSaved = false,
  envVar = ENV_VAR,
  locale = "en-US",
  children,
}: {
  apiKey: CreatedApiKey
  onDone: () => void
  doneLabel?: string
  title?: string
  description?: ReactNode
  picture?: ReactNode
  /** A Download .env button beside Copy key. */
  download?: boolean
  /** Mode, access and expiry as badges. */
  facts?: boolean
  confirm?: boolean
  /** The box ticked at first (previews). */
  defaultSaved?: boolean
  envVar?: string
  locale?: string
  children?: ReactNode
}) {
  const [saved, setSaved] = useState(defaultSaved)
  const canLeave = !confirm || saved
  return (
    <div className="grid min-w-0 gap-4">
      {picture && <div className="flex justify-center">{picture}</div>}
      <div className="grid justify-items-center gap-1.5 text-center">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="text-muted-foreground text-sm text-balance">{description}</p>
      </div>
      <div className="rounded-lg border border-dashed p-3">
        <SecretGroups
          value={apiKey.secret}
          prefix={apiKey.prefix}
          label={`API key ${apiKey.name}: ${apiKey.secret}`}
        />
      </div>
      <div className={cn("grid gap-2", download && "sm:grid-cols-2")}>
        <CopyButton value={apiKey.secret} variant="label" label="Copy key" className="w-full" />
        {download && (
          <Button variant="outline" onClick={() => downloadEnv(apiKey.secret, envVar)}>
            <DownloadIcon />
            Download .env
          </Button>
        )}
      </div>
      {children}
      {facts && (
        <div className="flex flex-wrap justify-center gap-2">
          <EnvBadge environment={apiKey.environment} />
          <ApiBadge>{ACCESS_LABEL[apiKey.access]}</ApiBadge>
          <ApiBadge>
            {apiKey.expiresAt
              ? `Expires ${formatDate(apiKey.expiresAt, { locale })}`
              : "Never expires"}
          </ApiBadge>
        </div>
      )}
      {confirm && (
        <SavedCheck checked={saved} onCheckedChange={setSaved} className="justify-center" />
      )}
      <Button onClick={onDone} disabled={!canLeave} className="w-full">
        {doneLabel}
      </Button>
    </div>
  )
}
