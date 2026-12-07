import { formatSeats, plural } from "../teams-kit/format"
import { roleLabel } from "../teams-kit/roles"
import { showTeamsToast } from "../teams-kit/teams-toast"
import type { Role, Seats } from "../teams-kit/types"

// Copyright (c) 2026 AuthUI · shared file d056cf79 · MIT License · https://authui.pro/license

/** A seats line for a toast: "13 of 15 seats used". */
const seatsLine = (seats?: Seats | null) =>
  seats ? formatSeats(seats.used + (seats.pending ?? 0), seats.total) : undefined

/** "Sam Lee now has the Admin role" or "Changed 2 roles to Viewer". */
export function showRoleChangedToast(names: readonly string[], role: Role) {
  return showTeamsToast(
    names.length === 1
      ? {
          title: `${names[0]!} now has the ${roleLabel(role)} role`,
          description: "Their access changes right away",
        }
      : { title: `Changed ${plural(names.length, "role")} to ${roleLabel(role)}` },
  )
}

/** "Added to Engineering" or "Added 3 members to Engineering". */
export function showAddedToTeamToast(count: number, team: string) {
  return showTeamsToast({
    title: count === 1 ? `Added to ${team}` : `Added ${plural(count, "member")} to ${team}`,
  })
}

/** "Omar Haddad is suspended". */
export function showSuspendedToast(name: string) {
  return showTeamsToast({
    title: `${name} is suspended`,
    description: "Signed out of every session",
  })
}

/** "Omar Haddad was removed" / "Removed 3 members", the seats left and Undo. */
export function showRemovedToast(
  names: readonly string[],
  { seats, onUndo }: { seats?: Seats | null; onUndo?: () => void } = {},
) {
  return showTeamsToast({
    title:
      names.length === 1 ? `${names[0]!} was removed` : `Removed ${plural(names.length, "member")}`,
    description: seatsLine(seats),
    tone: "info",
    action: onUndo && { label: "Undo", onClick: onUndo },
  })
}

/** Any other short confirmation ("Invitation resent", "Access extended"). */
export function showDoneToast(title: string, description?: string, onUndo?: () => void) {
  return showTeamsToast({
    title,
    description,
    tone: onUndo ? "info" : "success",
    action: onUndo && { label: "Undo", onClick: onUndo },
  })
}
