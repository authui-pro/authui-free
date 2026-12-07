"use client"

import { useId, useState } from "react"

import { ArrowRightIcon, Loader2Icon } from "lucide-react"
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
import { Input } from "@/components/ui/input"

import { NewOfficeTowerGlassArt } from "../illustrations/new-office-tower-glass-art"
import { OrgReadyGlassArt } from "../illustrations/org-ready-glass-art"
import { ErrorText } from "../teams-kit/error-text"
import { roleLabel } from "../teams-kit/roles"
import { showTeamsToast, TeamsToaster } from "../teams-kit/teams-toast"
import type { Role } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { TEAM_SIZES } from "./create-organization-data"
import type { SlugCheck } from "./create-organization-data"
import { slugify, type CreateOrganizationInput, type InviteInput } from "./create-organization-data"
import { InviteRow } from "./invite-row"
import { LogoField } from "./logo-field"
import { RoleSelect } from "./role-select"
import { SlugField } from "./slug-field"
import { StepList } from "./step-list"
import { TeamSizeSelect } from "./team-size-select"
import { slugReady, useSlugCheck } from "./use-slug-check"

// Copyright (c) 2026 AuthUI · create-organization 1.0.0 · MIT License · https://authui.pro/license

export { TeamsToaster }

/** What the dialog shows: the form, "is ready", or the invite form after it. */
export type CreateOrganizationView = "form" | "created" | "invite"

export interface CreateOrganizationProps {
  /**
   * Creates the organization on your backend (upload `logo` with it). Return a `TeamsError` (or
   * throw) to keep the form open with the error, e.g. `conflict` when the URL was just taken.
   */
  onCreate: (input: CreateOrganizationInput) => TeamsResult
  /** After it worked (the dialog shows "is ready"). */
  onCreated?: (input: CreateOrganizationInput) => void
  /** Checks a URL name as it's typed: available, taken (with free suggestions) or reserved. */
  checkSlug?: (slug: string) => SlugCheck | Promise<SlugCheck>
  /** What comes before the URL name; default "app.example.com/". */
  urlPrefix?: string
  defaultName?: string
  /** Default: made from the name ("Example Inc." → "example-inc") until it's edited. */
  defaultSlug?: string
  defaultLogo?: File | null
  /** Choices of "Team size"; default `TEAM_SIZES`. */
  teamSizes?: readonly string[]
  defaultTeamSize?: string
  /**
   * The creator's email domain ("example.com"): "Let people with an @example.com email request
   * to join". Leave out for public email domains (no checkbox then).
   */
  emailDomain?: string | null
  defaultDomainJoin?: boolean
  /** Sends invitations from the "is ready" view; without it there's no Invite step. */
  onInvite?: (input: InviteInput) => TeamsResult
  /** The invite form's role; default "member". */
  defaultRole?: Role
  /** "Go to Example Inc." on the "is ready" view (with the new URL name). */
  onContinue?: (slug: string) => void
  /** Whether the dialog is open (controlled); leave out to let it be. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Which view shows (controlled). */
  view?: CreateOrganizationView
  defaultView?: CreateOrganizationView
  onViewChange?: (view: CreateOrganizationView) => void
}

/**
 * "Create organization" in one dialog:
 * a logo,
 * the name and its URL
 * (checked as it's typed)
 * , the team size
 * ; `onCreate` makes it, then "Example Inc. is ready" offers to invite teammates. Controlled or
 * not (`open`, `view`). Mount `TeamsToaster` once for the "created" and "invitation sent" toasts.
 */
export function CreateOrganization({
  onCreate,
  onCreated,
  checkSlug,
  urlPrefix = "app.example.com/",
  defaultName = "",
  defaultSlug,
  defaultLogo = null,
  teamSizes = TEAM_SIZES,
  defaultTeamSize = "",
  emailDomain,
  defaultDomainJoin = true,
  onInvite,
  defaultRole = "member",
  onContinue,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  view: viewProp,
  defaultView = "form",
  onViewChange,
}: CreateOrganizationProps) {
  const id = useId()
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [name, setName] = useState(defaultName)
  const [slug, setSlug] = useState(defaultSlug ?? slugify(defaultName))
  const [slugEdited, setSlugEdited] = useState(defaultSlug !== undefined)
  const [logo, setLogo] = useState<File | null>(defaultLogo)
  const [teamSize, setTeamSize] = useState(defaultTeamSize)
  const [domainJoin, setDomainJoin] = useState(defaultDomainJoin)
  const [role, setRole] = useState<Role>(defaultRole)
  const [invited, setInvited] = useState<string[]>([])
  const slugState = useSlugCheck(slug, checkSlug)
  const action = useTeamsAction()
  const ready = name.trim() !== "" && slug !== "" && slugReady(slugState)

  async function create() {
    const input: CreateOrganizationInput = { name: name.trim(), slug }
    input.logo = logo
    if (teamSize) input.teamSize = teamSize
    if (emailDomain) input.domainJoin = domainJoin
    if (!(await action.run(() => onCreate(input)))) return
    setView("created")
    showTeamsToast({ title: `${input.name} created`, description: `${urlPrefix}${slug}` })
    onCreated?.(input)
  }

  const organization = name.trim() || "your organization"

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!action.pending) setOpen(next)
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto sm:max-w-md">
        {view === "created" ? (
          <>
            <div className="grid justify-items-center gap-2 text-center">
              <OrgReadyGlassArt className="w-60 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
              <DialogHeader className="place-items-center text-center">
                <DialogTitle className="text-xl font-semibold">{organization} is ready</DialogTitle>
                <DialogDescription>
                  You’re the owner of{" "}
                  <span className="text-foreground font-mono text-[13px]">
                    {urlPrefix}
                    {slug}
                  </span>
                </DialogDescription>
              </DialogHeader>
            </div>
            <StepList
              steps={[
                {
                  id: "create",
                  title: "Create organization",
                  detail: "Done · you’re the Owner",
                  done: true,
                },
                ...(onInvite
                  ? [
                      {
                        id: "invite",
                        title: "Invite teammates",
                        detail:
                          invited.length > 0
                            ? `Invited ${invited.join(", ")}`
                            : "They’ll get an email with a link",
                        done: invited.length > 0,
                        action: (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setView("invite")}
                          >
                            Invite
                          </Button>
                        ),
                      },
                    ]
                  : []),
              ]}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Close
              </Button>
              {onContinue && (
                <Button type="button" onClick={() => onContinue(slug)}>
                  Go to {organization}
                  <ArrowRightIcon />
                </Button>
              )}
            </DialogFooter>
          </>
        ) : view === "invite" ? (
          <>
            <DialogHeader className="text-left">
              <DialogTitle className="text-lg font-semibold">Invite teammates</DialogTitle>
              <DialogDescription>
                They’ll get an email with a link to join {organization}
                {organization.endsWith(".") ? "" : "."}
              </DialogDescription>
            </DialogHeader>
            <InviteRow
              id={`${id}-invite`}
              label="Email address"
              submitLabel="Send invitation"
              footer
              onInvite={(email) => onInvite?.({ emails: [email], role })}
              onSent={(email) => {
                setInvited((list) => [...list, email])
                showTeamsToast({
                  title: "Invitation sent",
                  description: `${email} · ${roleLabel(role)}`,
                })
                setView("created")
              }}
              role={<RoleSelect id={`${id}-role`} value={role} onChange={setRole} />}
              secondary={
                <Button type="button" variant="outline" onClick={() => setView("created")}>
                  Back
                </Button>
              }
            />
          </>
        ) : (
          <form
            noValidate
            className="grid gap-6"
            onSubmit={(event) => {
              event.preventDefault()
              if (ready && !action.pending) void create()
            }}
          >
            <NewOfficeTowerGlassArt className="-mb-2 w-50 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
            <DialogHeader className="text-left">
              <DialogTitle className="text-lg font-semibold">Create organization</DialogTitle>
              <DialogDescription>
                A shared space for your team’s projects, members and billing.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-5">
              <LogoField
                id={`${id}-logo`}
                defaultFile={defaultLogo}
                onChange={setLogo}
                disabled={action.pending}
              />
              <div className="grid gap-2">
                <label htmlFor={`${id}-name`} className="text-sm font-medium">
                  Organization name
                </label>
                <Input
                  id={`${id}-name`}
                  value={name}
                  autoComplete="organization"
                  disabled={action.pending}
                  onChange={(event) => {
                    setName(event.target.value)
                    if (!slugEdited) setSlug(slugify(event.target.value))
                  }}
                />
              </div>
              <SlugField
                id={`${id}-slug`}
                prefix={urlPrefix}
                value={slug}
                state={slugState}
                disabled={action.pending}
                onChange={(next) => {
                  setSlug(next)
                  setSlugEdited(true)
                }}
                onPick={(next) => {
                  setSlug(next)
                  setSlugEdited(true)
                }}
              />
              <TeamSizeSelect
                id={`${id}-size`}
                sizes={teamSizes}
                value={teamSize}
                onChange={setTeamSize}
                disabled={action.pending}
              />
              {emailDomain && (
                <label className="flex items-start gap-2.5 text-sm">
                  <Checkbox
                    checked={domainJoin}
                    disabled={action.pending}
                    onCheckedChange={(checked) => setDomainJoin(checked === true)}
                    className="mt-0.5"
                  />
                  <span>Let people with an @{emailDomain} email request to join</span>
                </label>
              )}
            </div>
            <ErrorText error={action.error} />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={action.pending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!ready || action.pending}>
                {action.pending && (
                  <Loader2Icon className="animate-spin" />
                )}
                {action.pending ? "Creating…" : "Create organization"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
