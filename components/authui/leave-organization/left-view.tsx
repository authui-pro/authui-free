import type { ReactNode } from "react"

import { MailIcon, ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { OpenDoorNameplatePencilArt } from "../illustrations/open-door-nameplate-pencil-art"
import { firstName } from "../teams-kit/format"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { OrgAvatar } from "../teams-kit/org-avatar"
import type { LeaveDestination } from "./leave-organization-data"

// Copyright (c) 2026 AuthUI · shared file db04de0c · MIT License · https://authui.pro/license

/** A "Continue to" row: picture, title over a muted line, an arrow. */
function DestinationRow({
  destination,
  onSelect,
}: {
  destination: LeaveDestination
  onSelect?: (id: string) => void
}) {
  const inner = (
    <>
      {destination.kind === "person" ? (
        <MemberAvatar
          person={{ name: destination.title, avatarUrl: destination.avatarUrl }}
          size="md"
        />
      ) : destination.kind === "organization" ? (
        <OrgAvatar org={{ name: destination.title, logoUrl: destination.avatarUrl }} />
      ) : (
        <span
          aria-hidden="true"
          className="bg-muted grid size-8 flex-none place-items-center rounded-lg [&_svg]:size-4"
        >
          <MailIcon />
        </span>
      )}
      <span className="grid min-w-0 flex-1 text-left">
        <span className="truncate text-sm font-medium">{destination.title}</span>
        {destination.description && (
          <span className="text-muted-foreground truncate text-[13px]">
            {destination.description}
          </span>
        )}
      </span>
      <ArrowRightIcon className="size-4 flex-none" />
    </>
  )
  const row =
    "hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full items-center gap-3 rounded-lg border px-4 py-3 outline-none focus-visible:ring-3"
  return destination.href ? (
    <a href={destination.href} className={row}>
      {inner}
    </a>
  ) : (
    <button type="button" className={row} onClick={() => onSelect?.(destination.id)}>
      {inner}
    </button>
  )
}

/**
 * "You left Example Inc.": the open-door pencil sketch, who was told, what stays (`note`) and
 * what's gone (`lost`), "Continue to" rows, Create organization / Go to my workspace and how to
 * come back (`rejoin`). Every part shows only when its prop is given. `title` wraps the heading
 * (a dialog passes its `DialogTitle`).
 */
export function LeftView({
  organizationName,
  personName,
  note,
  lost,
  destinations,
  onSelectDestination,
  onCreateOrganization,
  onContinue,
  continueLabel = "Go to my workspace",
  rejoin,
  title = (text) => (
    <h2 className="m-0 text-2xl leading-tight font-semibold tracking-tight">{text}</h2>
  ),
  className,
}: {
  organizationName: string
  personName: string
  note?: ReactNode
  lost?: string
  destinations?: readonly LeaveDestination[]
  onSelectDestination?: (id: string) => void
  onCreateOrganization?: () => void
  onContinue?: () => void
  continueLabel?: string
  rejoin?: string
  title?: (text: string) => ReactNode
  className?: string
}) {
  return (
    <div role="status" className={cn("grid justify-items-center gap-6 text-center", className)}>
      <OpenDoorNameplatePencilArt className="w-60 max-w-full [&>svg]:h-auto [&>svg]:max-w-full" />
      <div className="grid justify-items-center gap-2">
        {title(`You left ${organizationName}`)}
        <p className="text-muted-foreground m-0 max-w-[29rem] text-[15px] leading-relaxed">
          {firstName(personName)}, you’re no longer a member. The owner and admins of{" "}
          {organizationName} were notified.
          {note && <> {note}</>}
          {lost && <> {lost}</>}
        </p>
      </div>
      {destinations && destinations.length > 0 && (
        <div className="grid w-full max-w-[26.25rem] gap-2 text-left">
          <p className="text-muted-foreground m-0 text-xs font-medium">Continue to</p>
          {destinations.map((destination) => (
            <DestinationRow
              key={destination.id}
              destination={destination}
              onSelect={onSelectDestination}
            />
          ))}
        </div>
      )}
      {(onCreateOrganization || onContinue) && (
        <div className="flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">
          {onCreateOrganization && (
            <Button type="button" variant="outline" onClick={onCreateOrganization}>
              Create organization
            </Button>
          )}
          {onContinue && (
            <Button type="button" onClick={onContinue}>
              {continueLabel}
            </Button>
          )}
        </div>
      )}
      {rejoin && <p className="text-muted-foreground m-0 text-[13px]">{rejoin}</p>}
    </div>
  )
}
