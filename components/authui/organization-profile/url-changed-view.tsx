"use client"

import type { ReactNode } from "react"

import { KeyRoundIcon, CheckIcon, CopyIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { UrlRedirectUiArt } from "../illustrations/url-redirect-ui-art"
import { useCopy } from "../teams-kit/copy-field"
import { Note } from "../teams-kit/note"
import { hrefOf, shortUrl, type ProfileSso } from "./organization-profile-data"

// Copyright (c) 2026 AuthUI · shared file 630c3d78 · MIT License · https://authui.pro/license

/**
 * "Example Inc. moved to a new URL": the redirect picture, the new address (and until when old
 * links redirect), a note to update the ACS URL at the identity provider (`sso`), Copy new URL
 * and Done. `card` lays it out as a card body + footer, `dialog` as a dialog's content (`title`
 * wraps the heading, e.g. in `AlertDialogTitle`).
 */
export function UrlChangedView({
  organizationName,
  address,
  newSlug,
  redirectUntil,
  sso,
  days,
  onDone,
  layout = "card",
  title = (text) => <h3 className="m-0 text-lg font-semibold">{text}</h3>,
  className,
}: {
  organizationName: string
  /** The new address as people read it: app.example.com/example-hq. */
  address: string
  newSlug: string
  /** "Dec 29, 2026", when old links redirect. */
  redirectUntil?: string | null
  sso?: ProfileSso | null
  days: number
  onDone?: () => void
  layout?: "card" | "dialog"
  title?: (text: string) => ReactNode
  className?: string
}) {
  const { copied, copy } = useCopy()
  const acs = sso?.acsUrl ? shortUrl(sso.acsUrl(newSlug)) : null
  return (
    <div role="status" className={cn("grid min-w-0", layout === "dialog" && "gap-6", className)}>
      <div
        className={cn(
          "grid justify-items-center gap-4 text-center",
          layout === "card" && "px-6 pt-8 pb-6",
        )}
      >
        <UrlRedirectUiArt className="w-60 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
        <div className="grid justify-items-center gap-1.5">
          {title(`${organizationName} moved to a new URL`)}
          <p className="text-muted-foreground m-0 max-w-[30rem] text-sm leading-relaxed">
            Everyone now uses{" "}
            <span className="text-foreground font-mono text-[13px]">{address}</span>.
            {redirectUntil && ` Old links redirect until ${redirectUntil}.`}
          </p>
        </div>
        {sso && (
          <Note
            className="w-full text-left"
            icon={
              <KeyRoundIcon />
            }
          >
            <b>Update {sso.provider}.</b> Set the ACS URL
            {acs && (
              <>
                {" "}
                to <span className="font-mono">{acs}</span>
              </>
            )}
            . The old one keeps working for {days} days.
          </Note>
        )}
      </div>
      <div
        className={cn(
          "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
          layout === "card" && "border-t px-6 py-4",
        )}
      >
        <Button type="button" variant="outline" onClick={() => void copy(hrefOf(address))}>
          {copied ? (
            <CheckIcon />
          ) : (
            <CopyIcon />
          )}
          {copied ? "Copied" : "Copy new URL"}
          <span aria-live="polite" className="sr-only">
            {copied ? "Copied to the clipboard" : ""}
          </span>
        </Button>
        {onDone && (
          <Button type="button" onClick={onDone}>
            Done
          </Button>
        )}
      </div>
    </div>
  )
}
