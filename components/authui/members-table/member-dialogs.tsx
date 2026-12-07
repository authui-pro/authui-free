"use client"

import { useId, useState } from "react"

import { CheckIcon } from "lucide-react"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { ErrorText } from "../teams-kit/error-text"
import { firstName, plural } from "../teams-kit/format"
import { MemberAvatar } from "../teams-kit/member-avatar"
import { PersonLine } from "../teams-kit/person-line"
import { ASSIGNABLE_ROLES, ROLES, roleLabel } from "../teams-kit/roles"
import type { Role, Seats } from "../teams-kit/types"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { directoryLocked, type MemberRow } from "./members-data"

// Copyright (c) 2026 AuthUI · shared file 7b60cdc4 · MIT License · https://authui.pro/license

/** "Change role for Mia Chen": the assignable roles with what each can do. */
export function ChangeRoleDialog({
  member,
  organizationName,
  onOpenChange,
  onSave,
}: {
  /** Whose role; `null` closes the dialog. */
  member: MemberRow | null
  organizationName: string
  onOpenChange: (open: boolean) => void
  onSave: (role: Role) => TeamsResult
}) {
  const id = useId()
  const [picked, setPicked] = useState<Role | null>(null)
  const action = useTeamsAction()
  const role = picked ?? member?.role ?? "member"
  const close = (open: boolean) => {
    if (action.pending) return
    if (!open) {
      setPicked(null)
      action.setError(null)
    }
    onOpenChange(open)
  }
  return (
    <Dialog open={member !== null} onOpenChange={close}>
      <DialogContent className="gap-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change role for {member?.name}</DialogTitle>
          <DialogDescription>
            Pick what {member ? firstName(member.name) : ""} can do in {organizationName}.
          </DialogDescription>
        </DialogHeader>
        <RadioGroup
          aria-label="Role"
          value={role}
          onValueChange={(next) => {
            if (typeof next === "string" && ASSIGNABLE_ROLES.includes(next as Role))
              setPicked(next as Role)
          }}
          className="gap-2"
        >
          {ASSIGNABLE_ROLES.map((item) => (
            <Label
              key={item}
              htmlFor={`${id}-${item}`}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal",
                role === item && "border-foreground/40 bg-muted/50",
              )}
            >
              <RadioGroupItem id={`${id}-${item}`} value={item} className="mt-0.5" />
              <span className="grid gap-0.5">
                <span className="text-sm font-medium">{ROLES[item].label}</span>
                <span className="text-muted-foreground text-[13px]">{ROLES[item].description}</span>
              </span>
            </Label>
          ))}
        </RadioGroup>
        <ErrorText error={action.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={action.pending || role === member?.role}
            onClick={() => {
              void action.run(() => onSave(role)).then((ok) => ok && close(false))
            }}
          >
            {action.pending ? "Saving…" : "Save role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** "Suspend Omar Haddad?": signed out, can't sign in; the seat and their work stay. */
export function SuspendMemberDialog({
  member,
  onOpenChange,
  onSuspend,
}: {
  member: MemberRow | null
  onOpenChange: (open: boolean) => void
  onSuspend: () => TeamsResult
}) {
  const action = useTeamsAction()
  const close = (open: boolean) => {
    if (action.pending) return
    if (!open) action.setError(null)
    onOpenChange(open)
  }
  return (
    <AlertDialog open={member !== null} onOpenChange={close}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle>Suspend {member?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {member ? firstName(member.name) : ""} is signed out and can’t sign in. The seat and
            their work stay. You can reactivate any time.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorText error={action.error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={action.pending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={action.pending}
            onClick={() => {
              void action.run(onSuspend).then((ok) => ok && close(false))
            }}
          >
            {action.pending ? "Suspending…" : "Suspend member"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** A small check line: "Sign out of all sessions". */
function Consequence({ children }: { children: string }) {
  return (
    <li className="flex items-center gap-2 text-[13px] [&>svg]:size-4 [&>svg]:text-emerald-700 dark:[&>svg]:text-emerald-400">
      <CheckIcon />
      {children}
    </li>
  )
}

/**
 * "Remove Omar Haddad?" (or "Remove 3 members?"): who loses access, whom their projects and files
 * move to (`candidates`), that sessions and API keys go, and the seats it frees.
 */
export function RemoveMembersDialog({
  members,
  organizationName,
  candidates,
  seats,
  onOpenChange,
  onRemove,
}: {
  /** Who to remove; empty closes the dialog. */
  members: readonly MemberRow[]
  organizationName: string
  /** People who can take their projects and files (active members). */
  candidates: readonly MemberRow[]
  seats?: Seats | null
  onOpenChange: (open: boolean) => void
  onRemove: (transferTo: string | undefined) => TeamsResult
}) {
  const id = useId()
  const action = useTeamsAction()
  const leaving = new Set(members.map((member) => member.id))
  const choices = candidates.filter((person) => !leaving.has(person.id))
  const [picked, setPicked] = useState<string | null>(null)
  const transferTo = picked ?? choices[0]?.id
  const target = choices.find((person) => person.id === transferTo)
  const one = members.length === 1 ? members[0] : undefined
  const freed = members.filter((member) => member.role !== "guest").length
  const close = (open: boolean) => {
    if (action.pending) return
    if (!open) {
      setPicked(null)
      action.setError(null)
    }
    onOpenChange(open)
  }
  return (
    <AlertDialog open={members.length > 0} onOpenChange={close}>
      <AlertDialogContent className="gap-5 sm:max-w-md">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle>
            {one ? `Remove ${one.name}?` : `Remove ${plural(members.length, "member")}?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {one ? one.email : "They"} {one ? "loses" : "lose"} access to {organizationName} right
            away.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {!one && (
          <ul className="grid max-h-40 gap-2 overflow-y-auto">
            {members.map((member) => (
              <li key={member.id}>
                <PersonLine person={member} size="sm" />
              </li>
            ))}
          </ul>
        )}
        {choices.length > 0 && (
          <div className="grid gap-2">
            <Label htmlFor={`${id}-to`}>Transfer projects and files to</Label>
            <Select
              value={transferTo}
              onValueChange={(next) => {
                if (typeof next === "string") setPicked(next)
              }}
            >
              <SelectTrigger id={`${id}-to`} className="w-full">
                <SelectValue>
                  {target && (
                    <span className="flex items-center gap-2">
                      <MemberAvatar person={target} size="xs" />
                      {target.name}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {choices.map((person) => (
                  <SelectItem key={person.id} value={person.id}>
                    <span className="flex items-center gap-2">
                      <MemberAvatar person={person} size="xs" />
                      {person.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <ul className="grid gap-1.5">
          <Consequence>Signed out of all sessions</Consequence>
          <Consequence>API keys revoked</Consequence>
        </ul>
        {seats && freed > 0 && (
          <p className="bg-muted text-muted-foreground m-0 rounded-lg px-3 py-2 text-[13px] tabular-nums">
            Frees {plural(freed, "seat")} · {seats.used + (seats.pending ?? 0) - freed} of{" "}
            {seats.total} used
          </p>
        )}
        <ErrorText error={action.error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={action.pending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={action.pending}
            onClick={() => {
              void action.run(() => onRemove(target?.id)).then((ok) => ok && close(false))
            }}
          >
            {action.pending
              ? "Removing…"
              : one
                ? one.role === "guest"
                  ? "Remove guest"
                  : "Remove member"
                : `Remove ${plural(members.length, "member")}`}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * "Change 2 members to Viewer?": each change ("Member → Viewer") and who is skipped (a suspended
 * member their directory manages, the owner, guests).
 */
export function BulkRoleDialog({
  members,
  role,
  onOpenChange,
  onConfirm,
}: {
  members: readonly MemberRow[]
  /** The new role; `null` closes the dialog. */
  role: Role | null
  onOpenChange: (open: boolean) => void
  onConfirm: (memberIds: readonly string[]) => TeamsResult
}) {
  const action = useTeamsAction()
  const skipReason = (member: MemberRow) =>
    directoryLocked(member)
      ? `deactivated in ${member.directory!}`
      : member.role === "owner"
        ? "the owner"
        : member.role === "guest"
          ? "a guest"
          : member.role === role
            ? `already ${roleLabel(member.role)}`
            : null
  const changing = members.filter((member) => !skipReason(member))
  const skipped = members.filter((member) => skipReason(member))
  const close = (open: boolean) => {
    if (action.pending) return
    if (!open) action.setError(null)
    onOpenChange(open)
  }
  return (
    <AlertDialog open={role !== null} onOpenChange={close}>
      <AlertDialogContent className="gap-5 sm:max-w-md">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle>
            Change {plural(changing.length, "member")} to {role ? roleLabel(role) : ""}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {role ? ROLES[role].description : ""}.{" "}
            {skipped.length > 0 &&
              `${skipped.map((member) => member.name).join(", ")} ${
                skipped.length === 1 ? "is" : "are"
              } skipped.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="grid gap-2">
          {members.map((member) => {
            const reason = skipReason(member)
            return (
              <li key={member.id}>
                <PersonLine
                  person={member}
                  size="sm"
                  dim={Boolean(reason)}
                  detail={
                    reason
                      ? `Skipped: ${reason}`
                      : `${roleLabel(member.role)} → ${role ? roleLabel(role) : ""}`
                  }
                />
              </li>
            )
          })}
        </ul>
        <ErrorText error={action.error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={action.pending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            disabled={action.pending || changing.length === 0}
            onClick={() => {
              void action
                .run(() => onConfirm(changing.map((member) => member.id)))
                .then((ok) => ok && close(false))
            }}
          >
            {action.pending ? "Changing…" : `Change ${plural(changing.length, "role")}`}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
