"use client"

import type { ReactNode } from "react"

import { CheckIcon, CopyIcon, LockIcon, ExternalLinkIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { OrgProfileCardSceneArt } from "../illustrations/org-profile-card-scene-art"
import { useCopy } from "../teams-kit/copy-field"
import { formatDate } from "../teams-kit/format"
import { AvatarStack } from "../teams-kit/avatar-stack"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { OrgAvatar } from "../teams-kit/org-avatar"
import { RoleBadge } from "../teams-kit/role-badge"
import { roleLabel } from "../teams-kit/roles"
import type { Person } from "../teams-kit/types"
import { addressOf, type OrganizationProfileValue } from "./organization-profile-data"
import { hrefOf, siteLabel } from "./organization-profile-data"

// Copyright (c) 2026 AuthUI · organization-profile 1.0.0 · MIT License · https://authui.pro/license

/** One "Description · Product and design studio…" pair. */
function Pair({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="m-0 flex min-w-0 flex-wrap items-center gap-2">{children}</dd>
    </div>
  )
}

/** The ID in mono with an icon Copy button. */
function IdValue({ value }: { value: string }) {
  const { copied, copy } = useCopy()
  return (
    <>
      <span className="font-mono text-[13px] break-all">{value}</span>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy organization ID"}
        className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 grid size-7 place-items-center rounded-md outline-none focus-visible:ring-3 [&_svg]:size-4"
        onClick={() => void copy(value)}
      >
        {copied ? (
          <CheckIcon />
        ) : (
          <CopyIcon />
        )}
      </button>
    </>
  )
}

/**
 * The profile as a member sees it: who can change it (and whom to ask), the logo, name and URL,
 * then description, website, owner, plan, ID and created date as pairs.
 */
export function OrganizationProfileReadOnly({
  organization,
  urlPrefix,
  owner,
  admins,
  locale,
  timeZone,
  className,
}: {
  organization: OrganizationProfileValue
  urlPrefix: string
  owner?: Pick<Person, "name" | "avatarUrl"> | null
  admins?: readonly Pick<Person, "id" | "name" | "avatarUrl">[]
  locale?: string
  timeZone?: string
  className?: string
}) {
  return (
    <section
      aria-label="Organization profile"
      className={cn(
        "bg-card text-card-foreground w-full rounded-xl border text-sm shadow-sm",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-6 p-6 pb-0 max-sm:flex-col-reverse">
        <div className="grid gap-1.5">
          <h3 className="m-0 text-base font-semibold">Organization profile</h3>
          {organization.role && (
            <p className="text-muted-foreground m-0">
              You’re {/^[AEIOU]/.test(roleLabel(organization.role)) ? "an" : "a"}{" "}
              {roleLabel(organization.role)} of {organization.name}
              {organization.name.endsWith(".") ? "" : "."}
            </p>
          )}
          <p className="text-muted-foreground m-0 flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5">
            <LockIcon />
            Only owners and admins can change this.
          </p>
          {admins && admins.length > 0 && (
            <p className="text-muted-foreground m-0 flex flex-wrap items-center gap-2 text-[13px]">
              Ask an owner or admin to change this.
              <AvatarStack people={admins} size="sm" label="Owners and admins" />
            </p>
          )}
        </div>
        <OrgProfileCardSceneArt className="w-34 flex-none [&_svg]:h-auto [&_svg]:w-full" />
      </div>
      <div className="grid gap-6 p-6">
        <div className="flex min-w-0 items-center gap-3">
          <OrgAvatar org={organization} size="xl" />
          <div className="grid min-w-0 gap-0.5">
            <p className="m-0 text-base font-semibold">{organization.name}</p>
            <p className="text-muted-foreground m-0 truncate font-mono text-[13px]">
              {addressOf(urlPrefix, organization.slug)}
            </p>
          </div>
        </div>
        <dl className="m-0 grid gap-4">
          {organization.description && <Pair term="Description">{organization.description}</Pair>}
          {organization.website && (
            <Pair term="Website">
              <a
                href={hrefOf(organization.website)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 underline underline-offset-4 [&_svg]:size-3.5"
              >
                {siteLabel(organization.website)}
                <ExternalLinkIcon />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Pair>
          )}
          {owner && (
            <Pair term="Owner">
              <MemberAvatar person={owner} size="sm" />
              {owner.name}
            </Pair>
          )}
          {organization.plan && (
            <Pair term="Plan">
              <RoleBadge>{organization.plan}</RoleBadge>
              {organization.memberCount !== undefined && (
                <span className="text-muted-foreground text-[13px] tabular-nums">
                  {organization.memberCount} {organization.memberCount === 1 ? "member" : "members"}
                </span>
              )}
            </Pair>
          )}
          <Pair term="Organization ID">
            <IdValue value={organization.id} />
          </Pair>
          {organization.createdAt !== undefined && (
            <Pair term="Created">{formatDate(organization.createdAt, { locale, timeZone })}</Pair>
          )}
        </dl>
      </div>
    </section>
  )
}
