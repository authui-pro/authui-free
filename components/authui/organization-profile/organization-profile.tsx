"use client"

import { useId, useState } from "react"

import { Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { CopyField } from "../teams-kit/copy-field"
import { ErrorText } from "../teams-kit/error-text"
import { formatDate } from "../teams-kit/format"
import { TeamsToaster } from "../teams-kit/teams-toast"
import type { DateInput, Person } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { ChangeUrlDialog } from "./change-url-dialog"
import { DangerView } from "./danger-view"
import { LogoDialog, LogoPicker, useLogo, type LogoCallbacks } from "./logo-dialog"
import { OrganizationProfileReadOnly } from "./organization-profile-read-only"
import {
  addressOf,
  changedFields,
  changesOf,
  draftOf,
  nameProblem,
  type OrganizationProfileValue,
  type ProfileChanges,
  type ProfileDraft,
  type ProfileSso,
  type UrlChangeInput,
} from "./organization-profile-data"
import { DESCRIPTION_MAX } from "./organization-profile-data"
import { websiteProblem } from "./organization-profile-data"
import { DirtyDot, SlugInput, SlugStatusLine } from "./profile-parts"
import { SlugWarning } from "./profile-parts"
import { showProfileSavedToast, showSaveFailedToast } from "./profile-toasts"
import { UrlChangedView } from "./url-changed-view"
import { slugUsable, useSlugCheck, type SlugCheck } from "./use-slug-check"
import { useUrlChange } from "./use-url-change"

// Copyright (c) 2026 AuthUI · organization-profile 1.0.0 · MIT License · https://authui.pro/license

export { TeamsToaster }
export type { OrganizationProfileValue, ProfileChanges, ProfileSso, UrlChangeInput }

/**
 * What the card shows: the form, the "Change organization URL?" dialog over it, "moved to a new
 * URL" in its place
 * , or the Danger zone
 * .
 */
export type OrganizationProfileView =
  | "edit"
  | "change-url"
  | "url-changed"
  | "danger"

export interface OrganizationProfileProps {
  organization: OrganizationProfileValue
  /** What comes before the URL name: "app.example.com/". */
  urlPrefix: string
  /** Saves the changed fields (only those) on your backend. Return a `TeamsError` to show it. */
  onSave: (changes: ProfileChanges) => TeamsResult
  /** Changes the URL on your backend, after the confirm dialog. */
  onChangeUrl: (input: UrlChangeInput) => TeamsResult
  /** Whether a URL name is free (true = available); without it any valid name is offered. */
  checkSlug?: SlugCheck
  /** Members who can't edit: the profile shows read-only. */
  readOnly?: boolean
  /** Read-only view: the owner, and the owners and admins to ask (avatars). */
  owner?: Pick<Person, "name" | "avatarUrl"> | null
  admins?: readonly Pick<Person, "id" | "name" | "avatarUrl">[]
  /** The organization signs in with SSO: a new URL means a new ACS URL there. */
  sso?: ProfileSso | null
  /** How long old links (and the old ACS URL) keep working; default 30 days. */
  redirectDays?: number
  /** The Danger zone's line: "14 people lose access, 5 projects are deleted…". */
  dangerSummary?: string
  /** The viewer is the owner: Delete organization… is on. */
  canDelete?: boolean
  /** Opens your Delete organization flow. */
  onDeleteOrganization?: () => void
  /** Uploads a new logo (PNG, JPG or SVG up to 2 MB). Without it, no Replace. */
  onLogoChange?: LogoCallbacks["onLogoChange"]
  /** Removes the logo (the letter tile shows). Without it, no Remove. */
  onLogoRemove?: LogoCallbacks["onLogoRemove"]
  /** Undo in the "Logo removed" toast: puts the old logo back. */
  onLogoRestore?: LogoCallbacks["onLogoRestore"]
  /** Start with edits (e.g. a restored draft). */
  defaultChanges?: Partial<ProfileDraft>
  /** Which view shows (controlled); leave out to let the block keep it. */
  view?: OrganizationProfileView
  defaultView?: OrganizationProfileView
  onViewChange?: (view: OrganizationProfileView) => void
  /** "Now" for the redirect date (default: the current time). */
  now?: DateInput
  locale?: string
  timeZone?: string
  className?: string
}

/**
 * "Organization profile": a settings card for
 * the logo,
 * the name, the URL (checked as you type
 * , with what a new URL changes
 * )
 * , a description
 * , the website
 * , the organization ID
 * . Save changes calls `onSave`; a new URL first asks in a dialog and calls `onChangeUrl`, then
 * the card says where it moved. `readOnly` shows the profile to members.
 */
export function OrganizationProfile({
  organization,
  urlPrefix,
  onSave,
  onChangeUrl,
  checkSlug,
  readOnly = false,
  owner,
  admins,
  sso,
  redirectDays = 30,
  dangerSummary,
  canDelete = false,
  onDeleteOrganization,
  onLogoChange,
  onLogoRemove,
  onLogoRestore,
  defaultChanges,
  view: viewProp,
  defaultView = "edit",
  onViewChange,
  now,
  locale,
  timeZone,
  className,
}: OrganizationProfileProps) {
  const id = useId()
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [saved, setSaved] = useState(() => draftOf(organization))
  const [draft, setDraft] = useState<ProfileDraft>(() => ({
    ...draftOf(organization),
    ...defaultChanges,
  }))
  const save = useTeamsAction()
  const url = useUrlChange({
    organization: { id: organization.id, slug: saved.slug },
    urlPrefix,
    onChangeUrl,
    redirectDays,
    now,
    locale,
    timeZone,
  })
  const logo = useLogo(organization, { onLogoChange, onLogoRemove, onLogoRestore })
  const slugStatus = useSlugCheck(draft.slug, saved.slug, checkSlug)

  if (readOnly)
    return (
      <OrganizationProfileReadOnly
        organization={organization}
        urlPrefix={urlPrefix}
        owner={owner}
        admins={admins}
        locale={locale}
        timeZone={timeZone}
        className={className}
      />
    )

  const changed = changedFields(saved, draft)
  const problems = {
    name: nameProblem(draft.name),
    website: websiteProblem(draft.website),
  }
  const valid = Object.values(problems).every((problem) => !problem) && slugUsable(slugStatus)
  const busy = save.pending || url.pending
  const set = (field: keyof ProfileDraft) => (value: string) =>
    setDraft((current) => ({ ...current, [field]: value }))
  const dot = (field: keyof ProfileDraft) => changed.includes(field) && <DirtyDot />

  async function submit() {
    if (!valid || changed.length === 0 || busy) return
    if (changed.includes("slug")) return setView("change-url")
    const ok = await save.run(() => onSave(changesOf(saved, draft)))
    if (!ok) return showSaveFailedToast(() => void submit())
    setSaved(draft)
    showProfileSavedToast()
  }

  async function changeUrl() {
    const changes = changesOf(saved, draft)
    const ok = await url.change(
      draft.slug,
      {
        redirect: url.redirect,
      },
      Object.keys(changes).length > 0 ? () => onSave(changes) : undefined,
    )
    if (!ok) return
    setSaved(draft)
    setView("url-changed")
  }

  const card = "bg-card text-card-foreground w-full rounded-xl border text-sm shadow-sm"
  const last = url.done ?? { from: saved.slug, to: draft.slug, redirect: true }
  const redirectUntil = last.redirect ? url.until : null

  if (view === "url-changed")
    return (
      <div className={cn(card, className)}>
        <UrlChangedView
          organizationName={draft.name || organization.name}
          address={addressOf(urlPrefix, last.to)}
          newSlug={last.to}
          redirectUntil={redirectUntil}
          sso={sso}
          days={redirectDays}
          onDone={() => setView("edit")}
        />
      </div>
    )

  if (view === "danger")
    return (
      <DangerView
        organizationName={organization.name}
        summary={dangerSummary}
        canDelete={canDelete}
        onBack={() => setView("edit")}
        onDeleteOrganization={onDeleteOrganization}
        className={className}
      />
    )

  return (
    <section aria-labelledby={`${id}-title`} className={cn(card, className)}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <div className="grid gap-1.5 p-6 pb-0">
          <h3 id={`${id}-title`} className="m-0 text-base font-semibold">
            Organization profile
          </h3>
          <p className="text-muted-foreground m-0">
            How {organization.name} appears to members, in invitations and emails.
          </p>
        </div>
        <fieldset disabled={busy} className="m-0 grid min-w-0 gap-6 border-0 p-6">
          <div className="grid gap-2">
            <span className="text-sm font-medium">Logo</span>
            <LogoPicker
              organization={organization}
              logo={logo}
              hint="PNG or SVG, at least 256 × 256 px."
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-name`}>
              Name
              {dot("name")}
            </Label>
            <Input
              id={`${id}-name`}
              value={draft.name}
              maxLength={64}
              aria-invalid={problems.name ? true : undefined}
              aria-describedby={problems.name ? `${id}-name-error` : undefined}
              onChange={(event) => set("name")(event.target.value)}
            />
            <ErrorText id={`${id}-name-error`} error={problems.name} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-slug`}>
              URL
              {dot("slug")}
            </Label>
            <SlugInput
              id={`${id}-slug`}
              prefix={urlPrefix}
              value={draft.slug}
              onChange={(value) => set("slug")(value.toLowerCase())}
              invalid={slugStatus.state === "taken" || slugStatus.state === "invalid"}
              describedBy={`${id}-slug-status`}
            />
            <SlugStatusLine id={`${id}-slug-status`} slug={draft.slug} status={slugStatus} />
            <SlugWarning
              lead={`If you change the URL, links to ${addressOf(urlPrefix, saved.slug)} change too.`}
              redirect
              days={redirectDays}
              sso={sso}
            />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`${id}-description`}>
                Description
                {dot("description")}
              </Label>
              <span className="text-muted-foreground text-[13px]">Optional</span>
            </div>
            <Textarea
              id={`${id}-description`}
              value={draft.description}
              maxLength={DESCRIPTION_MAX}
              rows={3}
              aria-describedby={`${id}-description-count`}
              onChange={(event) => set("description")(event.target.value)}
            />
            <p
              id={`${id}-description-count`}
              className="text-muted-foreground m-0 text-right text-[13px] tabular-nums"
            >
              {draft.description.length} / {DESCRIPTION_MAX}
            </p>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`${id}-website`}>
                Website
                {dot("website")}
              </Label>
              <span className="text-muted-foreground text-[13px]">Optional</span>
            </div>
            <Input
              id={`${id}-website`}
              type="url"
              inputMode="url"
              placeholder="https://example.com"
              value={draft.website}
              aria-invalid={problems.website ? true : undefined}
              aria-describedby={problems.website ? `${id}-website-error` : undefined}
              onChange={(event) => set("website")(event.target.value)}
            />
            <ErrorText id={`${id}-website-error`} error={problems.website} />
          </div>
          <CopyField
            label="Organization ID"
            value={organization.id}
            description="Use it in API calls and when contacting support."
          />
          <ErrorText error={save.error} />
        </fieldset>
        <div className="flex flex-col gap-3 border-t px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
            {organization.createdAt !== undefined && (
              <span>
                Created {formatDate(organization.createdAt, { locale, timeZone })}
                {organization.createdBy && ` by ${organization.createdBy}`}
              </span>
            )}
            <button
              type="button"
              className="text-foreground focus-visible:ring-ring/50 rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3"
              onClick={() => setView("danger")}
            >
              Danger zone
            </button>
          </div>
          <Button
            type="submit"
            disabled={!valid || changed.length === 0 || busy}
            className="max-sm:w-full"
          >
            {save.pending && (
              <Loader2Icon className="animate-spin" />
            )}
            {save.pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>

      <LogoDialog organization={organization} logo={logo} />
      <ChangeUrlDialog
        open={view === "change-url"}
        onOpenChange={(open) => {
          if (!open) {
            url.setError(null)
            setView("edit")
          }
        }}
        organizationName={organization.name}
        from={addressOf(urlPrefix, saved.slug)}
        to={addressOf(urlPrefix, draft.slug)}
        newSlug={draft.slug}
        consequences
        sso={sso}
        apiId={organization.id}
        days={redirectDays}
        redirectUntil={url.until}
        redirect={{ value: url.redirect, onChange: url.setRedirect }}
        pending={url.pending}
        error={url.error}
        onConfirm={() => void changeUrl()}
      />
    </section>
  )
}
