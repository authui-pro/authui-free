"use client"

import type { ReactNode } from "react"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { cn } from "@/lib/utils"

import { GuestAccessChipsUiArt } from "../illustrations/guest-access-chips-ui-art"
import { daysUntil } from "../teams-kit/format"
import type { DateFormat } from "../teams-kit/format"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { RoleBadge } from "../teams-kit/role-badge"
import { StatusBadge } from "../teams-kit/status-badge"
import type { DateInput } from "../teams-kit/types"
import { useControllable } from "../teams-kit/use-controllable"
import type { HoverMember } from "./member-card-data"
import {
  AccessUntil,
  CardActions,
  CardEmail,
  CardLoading,
  LocalTimeLine,
  PresenceLine,
  SharedProjectsLine,
  SuspendedNote,
  TeamsLines,
} from "./member-card-parts"

// Copyright (c) 2026 AuthUI · member-hover-card 1.0.0 · MIT License · https://authui.pro/license

export type { HoverMember }

export interface MemberHoverCardProps {
  member: HoverMember
  /** What opens the card on hover or focus: an avatar, a name, an @mention. */
  children: ReactNode
  /** Classes of the trigger (an `<a>` around `children`). */
  triggerClassName?: string
  /** Whether the card is open (controlled); leave out to let hover decide. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The person is still loading: the card shows a skeleton. */
  loading?: boolean
  /** "Now" for presence and local time (default: the current time). */
  now?: DateInput
  /** Date format; `timeZone` is the viewer's (local time "7 h ahead of you"). */
  locale?: string
  timeZone?: string
  /** Opens a conversation with them. Off for suspended people. Without it, no button. */
  onMessage?: (member: HoverMember) => void
  /** Opens their profile (e.g. the member-detail-sheet block). Without it, no button. */
  onViewProfile?: (member: HoverMember) => void
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
}

/**
 * A person's hover card: avatar, name
 * and role
 * , email with copy
 * and their details; a guest shows their company and access end, a suspended person is greyed
 * with the reason. Opens on hover or keyboard focus of `children`.
 */
export function MemberHoverCard({
  member,
  children,
  triggerClassName,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  loading = false,
  now = new Date(),
  locale,
  timeZone,
  onMessage,
  onViewProfile,
  side = "bottom",
  align = "start",
}: MemberHoverCardProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const format: DateFormat = { locale, timeZone }
  const suspended = member.status === "suspended"
  const guest = member.role === "guest"
  return (
    <HoverCard open={open} onOpenChange={setOpen}>
      <HoverCardTrigger
        className={cn(
          "focus-visible:ring-ring/50 inline-flex cursor-default rounded-full outline-none focus-visible:ring-3",
          triggerClassName,
        )}
      >
        {children}
      </HoverCardTrigger>
      <HoverCardContent
        side={side}
        align={align}
        className="w-[min(24rem,calc(100vw-2rem))] gap-0 p-4"
      >
        {loading ? (
          <CardLoading name={member.name} />
        ) : (
          <div className="grid gap-3">
            <div className="flex items-start gap-3">
              <MemberAvatar person={member} size="lg" dim={suspended} />
              <div className="grid min-w-0 flex-1 gap-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span
                    className={cn("truncate font-semibold", suspended && "text-muted-foreground")}
                  >
                    {member.name}
                  </span>
                  <RoleBadge role={member.role} />
                  {guest && member.accessUntil && daysUntil(member.accessUntil, now) <= 30 && (
                    <AccessUntil until={member.accessUntil} now={now} format={format} />
                  )}
                  {suspended && <StatusBadge status="suspended" />}
                </div>
                <CardEmail email={member.email} />
              </div>
              {guest && (
                <GuestAccessChipsUiArt className="w-32 flex-none [&_svg]:h-auto [&_svg]:w-full" />
              )}
            </div>
            {suspended && <SuspendedNote member={member} format={format} />}
            <div className="grid gap-2">
              {member.lastActiveAt && (
                <PresenceLine
                  lastActiveAt={member.lastActiveAt}
                  now={now}
                  format={format}
                  dim={suspended}
                />
              )}
              <TeamsLines member={member} />
              {member.timeZone && !suspended && (
                <LocalTimeLine timeZone={member.timeZone} now={now} format={format} />
              )}
              {!guest && <SharedProjectsLine projects={member.sharedProjects ?? []} />}
            </div>
            <CardActions
              onMessage={onMessage && (() => onMessage(member))}
              messageDisabled={suspended}
              onViewProfile={onViewProfile && (() => onViewProfile(member))}
            />
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}

export interface MemberStackHoverCardsProps extends Omit<
  MemberHoverCardProps,
  "member" | "children" | "triggerClassName" | "open" | "defaultOpen" | "onOpenChange" | "loading"
> {
  /** The group: "Design" → "Design · 3". */
  label: string
  members: readonly HoverMember[]
  /** How many avatars show (default 4); the rest is "+N". */
  max?: number
  /** Whose card is open (controlled); `null` = none. */
  openId?: string | null
  defaultOpenId?: string | null
  onOpenIdChange?: (id: string | null) => void
  /** People whose details are still loading. */
  loadingIds?: readonly string[]
  className?: string
}

/**
 * A team's avatar stack ("Design · 3") where every avatar opens that person's hover card.
 */
export function MemberStackHoverCards({
  label,
  members,
  max = 4,
  openId: openIdProp,
  defaultOpenId = null,
  onOpenIdChange,
  loadingIds = [],
  className,
  ...card
}: MemberStackHoverCardsProps) {
  const [openId, setOpenId] = useControllable(openIdProp, defaultOpenId, onOpenIdChange)
  const shown = members.slice(0, max)
  const rest = members.length - shown.length
  return (
    <div
      className={cn(
        "inline-flex items-center gap-3 rounded-lg border border-dashed px-3 py-2 text-[13px]",
        className,
      )}
    >
      <span className="flex items-center">
        {shown.map((member, index) => (
          <MemberHoverCard
            key={member.id}
            {...card}
            member={member}
            loading={loadingIds.includes(member.id)}
            open={openId === member.id}
            onOpenChange={(next) => {
              if (next) setOpenId(member.id)
              else if (openId === member.id) setOpenId(null)
            }}
            triggerClassName={cn("relative hover:z-10 focus-visible:z-10", index > 0 && "-ml-2")}
          >
            <MemberAvatar
              person={member}
              size="sm"
              dim={member.status === "suspended"}
              className={cn(
                "ring-card rounded-full ring-2",
                openId === member.id && "ring-foreground/40",
              )}
            />
            <span className="sr-only">{member.name}</span>
          </MemberHoverCard>
        ))}
        {rest > 0 && (
          <span className="bg-muted text-muted-foreground ring-card -ml-2 grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[11px] font-medium ring-2">
            +{rest}
          </span>
        )}
      </span>
      <span className="text-muted-foreground">
        {label} · {members.length}
      </span>
    </div>
  )
}
