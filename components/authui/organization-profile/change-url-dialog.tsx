"use client"

import { useId, type ReactNode } from "react"

import { ArrowRightIcon, LinkIcon, KeyRoundIcon, InfoIcon, Loader2Icon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

import { UrlRedirectInkArt } from "../illustrations/url-redirect-ink-art"
import { ErrorText } from "../teams-kit/error-text"
import type { TeamsError } from "../teams-kit/teams-error"
import { shortUrl, type ProfileSso } from "./organization-profile-data"

// Copyright (c) 2026 AuthUI · shared file e50bba5a · MIT License · https://authui.pro/license

/** A controlled checkbox of the dialog; leave it out to hide the checkbox. */
export interface UrlChoice {
  value: boolean
  onChange: (value: boolean) => void
}

/** One line of "what changes": an icon and a sentence. */
function Consequence({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none">
      {icon}
      <span className="min-w-0 [&_code]:font-mono [&_code]:text-[13px]">{children}</span>
    </li>
  )
}

/**
 * "Change organization URL?": the ink sketch, the old address struck through and the new one,
 * what changes (`consequences`: old links and their redirect, the new SSO ACS URL, API calls by
 * `apiId`), the redirect and email checkboxes (each only when given), Cancel and Change URL
 * (`onConfirm`; the dialog stays open while it runs and shows `error`).
 */
export function ChangeUrlDialog({
  open,
  onOpenChange,
  organizationName,
  from,
  to,
  newSlug,
  consequences = true,
  sso,
  apiId,
  days,
  redirectUntil,
  redirect,
  notify,
  notifyCount,
  pending = false,
  error,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  organizationName: string
  /** The old and new addresses as people read them: app.example.com/example-inc. */
  from: string
  to: string
  newSlug: string
  consequences?: boolean
  sso?: ProfileSso | null
  apiId?: string
  days: number
  /** "Dec 29, 2026". */
  redirectUntil: string
  redirect?: UrlChoice
  notify?: UrlChoice
  /** How many other people the email reaches: "Email the 13 other people…". */
  notifyCount?: number
  pending?: boolean
  error?: TeamsError | string | null
  onConfirm: () => void
}) {
  const id = useId()
  const redirecting = redirect?.value ?? false
  const acs = sso?.acsUrl ? shortUrl(sso.acsUrl(newSlug)) : null

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <AlertDialogContent className="gap-5 sm:max-w-md">
        <UrlRedirectInkArt className="w-50 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle className="text-lg font-semibold">
            Change organization URL?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Everyone in {organizationName} will use the new address.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid min-w-0 gap-1 rounded-lg border px-3 py-2.5 font-mono text-[13px]">
          <span className="text-muted-foreground truncate line-through">
            <span className="sr-only">From </span>
            {from}
          </span>
          <span className="flex min-w-0 items-center gap-2 [&_svg]:size-3.5 [&_svg]:flex-none">
            <ArrowRightIcon className="text-muted-foreground" />
            <span className="sr-only">to </span>
            <span className="truncate">{to}</span>
          </span>
        </div>
        {consequences && (
          <ul className="[&_svg]:text-muted-foreground m-0 grid list-none gap-2.5 p-0 text-sm">
            <Consequence
              icon={
                <LinkIcon />
              }
            >
              Bookmarks and shared links to the old URL change.
              {redirect &&
                (redirecting
                  ? ` They redirect to the new URL for ${days} days, then stop working.`
                  : " They stop working right away.")}
            </Consequence>
            {sso && (
              <Consequence
                icon={
                  <KeyRoundIcon />
                }
              >
                SSO sign-in uses the new ACS URL
                {acs && (
                  <>
                    {" "}
                    <code>{acs}</code>
                  </>
                )}
                : update it in {sso.provider}. The old one keeps working for {days} days.
              </Consequence>
            )}
            {apiId && (
              <Consequence
                icon={
                  <InfoIcon />
                }
              >
                API integrations keep working: they use the ID <code>{apiId}</code>.
              </Consequence>
            )}
          </ul>
        )}
        {(redirect || notify) && (
          <div className="grid gap-3">
            {redirect && (
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id={`${id}-redirect`}
                  checked={redirect.value}
                  disabled={pending}
                  onCheckedChange={(checked) => redirect.onChange(checked === true)}
                />
                <Label htmlFor={`${id}-redirect`} className="font-normal">
                  Redirect old links for {days} days, until {redirectUntil}
                </Label>
              </div>
            )}
            {notify && (
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id={`${id}-notify`}
                  checked={notify.value}
                  disabled={pending}
                  onCheckedChange={(checked) => notify.onChange(checked === true)}
                />
                <Label htmlFor={`${id}-notify`} className="font-normal">
                  {notifyCount
                    ? `Email the ${notifyCount} other ${notifyCount === 1 ? "person" : "people"} in ${organizationName}`
                    : `Email everyone in ${organizationName}`}
                  {organizationName.endsWith(".") ? "" : "."}
                </Label>
              </div>
            )}
          </div>
        )}
        <ErrorText error={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button type="button" disabled={pending} onClick={onConfirm}>
            {pending && (
              <Loader2Icon className="animate-spin" />
            )}
            Change URL
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
