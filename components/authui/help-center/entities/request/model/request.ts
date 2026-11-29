import { CURRENT_USER, PEOPLE } from "../../../shared/api/people"
import type { SupportRequest } from "../../../shared/api/requests"

// Copyright (c) 2026 AuthUI · shared file 79c721e3 · MIT License · https://authui.pro/license

/** The user opened it (else they are in CC). */
export function isMine(request: SupportRequest): boolean {
  return request.openedBy === CURRENT_USER.person.id
}

/** "Opened by you · 14:02", "Opened by Alex Kim · Nov 25 · you're in CC". */
export function openedLine(request: SupportRequest): string {
  if (isMine(request)) return `Opened by you · ${request.openedAt}`
  const inCc = request.cc.includes(CURRENT_USER.person.id) ? " · you're in CC" : ""
  return `Opened by ${PEOPLE[request.openedBy].name} · ${request.openedAt}${inCc}`
}

/** Tab counts: open (not solved yet), solved (solved and closed), all. */
export function requestCounts(list: readonly SupportRequest[]): {
  open: number
  solved: number
  all: number
} {
  const solved = list.filter((r) => r.status === "solved" || r.status === "closed").length
  return { open: list.length - solved, solved, all: list.length }
}
