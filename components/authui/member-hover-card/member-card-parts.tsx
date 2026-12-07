"use client"

import type { ReactNode } from "react"

import { CheckIcon, CopyIcon, ClockIcon, UsersIcon, FolderIcon, Building2Icon, BanIcon, MessageCircleIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import { useCopy } from "../teams-kit/copy-field"
import { daysUntil, formatDate, formatDay, plural, type DateFormat } from "../teams-kit/format"
import { UntilBadge } from "../teams-kit/status-badge"
import type { DateInput } from "../teams-kit/types"
import { localTime, presenceOf, type HoverMember } from "./member-card-data"

// Copyright (c) 2026 AuthUI · shared file 8d829b0a · MIT License · https://authui.pro/license

/** One line of the card: a muted 16px icon and 13px text. */
export function CardLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="[&>svg]:text-muted-foreground flex min-w-0 items-center gap-2 text-[13px] [&>svg]:size-4 [&>svg]:flex-none">
      {icon}
      <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">{children}</div>
    </div>
  )
}

/** The muted part of a line (" · 7 h ahead of you"). */
const Muted = ({ children }: { children: ReactNode }) => (
  <span className="text-muted-foreground">{children}</span>
)

/** The email with a 28px copy button that turns into a check for a moment. */
export function CardEmail({ email }: { email: string }) {
  const { copied, copy } = useCopy()
  return (
    <span className="flex min-w-0 items-center gap-1">
      <span className="text-muted-foreground truncate text-[13px]">{email}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={copied ? "Email copied" : `Copy ${email}`}
        className="text-muted-foreground size-7 flex-none"
        onClick={() => {
          void copy(email)
        }}
      >
        {copied ? (
          <CheckIcon />
        ) : (
          <CopyIcon />
        )}
      </Button>
    </span>
  )
}

/** A guest's access end: "Until Dec 31", or amber "Ends in 16 days" within 30 days. */
export function AccessUntil({
  until,
  now,
  format,
}: {
  until: DateInput
  now: DateInput
  format?: DateFormat
}) {
  const days = daysUntil(until, now)
  return days <= 30 ? (
    <UntilBadge soon>Ends in {plural(days, "day")}</UntilBadge>
  ) : (
    <UntilBadge>Until {formatDay(until, format)}</UntilBadge>
  )
}

/** "● Active 3 min ago · Today, 10:42" (green the same day) or "○ Last active Nov 28, 2026". */
export function PresenceLine({
  lastActiveAt,
  now,
  format,
  dim = false,
}: {
  lastActiveAt: DateInput
  now: DateInput
  format?: DateFormat
  dim?: boolean
}) {
  const presence = presenceOf(lastActiveAt, now, format)
  const online = presence.online && !dim
  return (
    <CardLine
      icon={
        <span
          aria-hidden="true"
          className={cn(
            "mx-1 size-2 flex-none rounded-full",
            online ? "bg-emerald-600 dark:bg-emerald-400" : "bg-muted-foreground",
          )}
        />
      }
    >
      <span>{presence.text}</span>
      {presence.detail && <Muted>· {presence.detail}</Muted>}
    </CardLine>
  )
}

/** "🕑 17:45 local time · 7 h ahead of you". */
export function LocalTimeLine({
  timeZone,
  now,
  format,
}: {
  timeZone: string
  now: DateInput
  format?: DateFormat
}) {
  const local = localTime(timeZone, now, format)
  return (
    <CardLine
      icon={
        <ClockIcon />
      }
    >
      <span className="tabular-nums">{local.time} local time</span>
      <Muted>· {local.diff}</Muted>
    </CardLine>
  )
}

const TEAMS_ICON = (
  <UsersIcon />
)

const FOLDER_ICON = (
  <FolderIcon />
)

const TeamBadge = ({ children }: { children: ReactNode }) => (
  <Badge variant="secondary" className="font-medium">
    {children}
  </Badge>
)

/**
 * Teams: badges with "Team lead" (`form="badges"`) or "Leads Marketing · 3 people"
 * (`form="leads"`, falls back to badges). A guest gets "External · contractor.io · no team" and
 * "Only sees Website redesign".
 */
export function TeamsLines({
  member,
  form = "badges",
}: {
  member: HoverMember
  form?: "badges" | "leads"
}) {
  if (member.role === "guest")
    return (
      <>
        <CardLine
          icon={
            <Building2Icon />
          }
        >
          <span>External{member.company ? ` · ${member.company}` : ""}</span>
          <Muted>· no team</Muted>
        </CardLine>
        {member.projects && member.projects.length > 0 && (
          <CardLine icon={FOLDER_ICON}>
            <span>Only sees {member.projects.join(", ")}</span>
          </CardLine>
        )}
      </>
    )
  const lead = member.teamLead
  if (form === "leads" && lead)
    return (
      <CardLine icon={TEAMS_ICON}>
        <span>Leads</span>
        <TeamBadge>{lead.team}</TeamBadge>
        {lead.memberCount !== undefined && (
          <Muted>· {plural(lead.memberCount, "person", "people")}</Muted>
        )}
      </CardLine>
    )
  const teams = member.teams ?? []
  return (
    <CardLine icon={TEAMS_ICON}>
      {teams.length === 0 ? (
        <Muted>No team</Muted>
      ) : (
        teams.map((team) => <TeamBadge key={team}>{team}</TeamBadge>)
      )}
      {lead && teams.includes(lead.team) && <Muted>Team lead</Muted>}
    </CardLine>
  )
}

/** "📁 Website redesign · you both work on it". */
export function SharedProjectsLine({ projects }: { projects: readonly string[] }) {
  if (projects.length === 0) return null
  return (
    <CardLine icon={FOLDER_ICON}>
      <span>{projects.join(", ")}</span>
      <Muted>· you both work on {projects.length === 1 ? "it" : "them"}</Muted>
    </CardLine>
  )
}

/** The amber note of a suspended person: "Deactivated in Okta · Nov 2, 2026. …". */
export function SuspendedNote({ member, format }: { member: HoverMember; format?: DateFormat }) {
  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-lg border border-amber-600/30 bg-amber-500/10 p-3 text-[13px] text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200 [&>svg]:mt-px [&>svg]:size-4 [&>svg]:flex-none"
    >
      <BanIcon />
      <span>
        {member.deactivated
          ? `Deactivated in ${member.deactivated.by} · ${formatDate(member.deactivated.at, format)}.`
          : "Suspended."}{" "}
        Messages won’t reach them.
      </span>
    </div>
  )
}

/** Message (outline; off for suspended people) and View profile, at the right of a rule. */
export function CardActions({
  onMessage,
  onViewProfile,
  messageDisabled = false,
}: {
  onMessage?: () => void
  onViewProfile?: () => void
  messageDisabled?: boolean
}) {
  if (!onMessage && !onViewProfile) return null
  return (
    <div className="flex justify-end gap-2 border-t pt-3">
      {onMessage && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={messageDisabled}
          onClick={onMessage}
        >
          <MessageCircleIcon />
          Message
        </Button>
      )}
      {onViewProfile && (
        <Button type="button" size="sm" onClick={onViewProfile}>
          View profile
        </Button>
      )}
    </div>
  )
}

/** While the person loads: an avatar, two lines and "Loading Diego Ruiz…" for screen readers. */
export function CardLoading({ name }: { name: string }) {
  return (
    <div role="status" className="grid gap-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
      </div>
      <Skeleton className="h-3 w-52" />
      <Skeleton className="h-3 w-40" />
      <span className="sr-only">Loading {name}…</span>
    </div>
  )
}
