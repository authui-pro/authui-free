import type { ReactNode } from "react"

import { MemberAvatar } from "../teams-kit/member-avatar"
import type { OwnerCandidate } from "./leave-organization-data"

// Copyright (c) 2026 AuthUI · shared file e6b72ffd · MIT License · https://authui.pro/license

/**
 * The only owner can't leave: who could take over (`candidates`, admins) and `notes` under them
 * (what changes, how to come back). The heading and buttons are the caller's (a dialog's
 * header and footer).
 */
export function BlockedView({
  candidates,
  notes,
}: {
  candidates?: readonly OwnerCandidate[]
  notes?: readonly ReactNode[]
}) {
  return (
    <>
      {candidates && candidates.length > 0 && (
        <div className="grid gap-2">
          <p className="m-0 text-sm font-medium">Admins who can become owner</p>
          <ul className="m-0 grid list-none gap-2 p-0">
            {candidates.map((candidate) => (
              <li key={candidate.id} className="flex items-center gap-3 rounded-lg border p-3">
                <MemberAvatar person={candidate} />
                <div className="grid min-w-0 text-sm">
                  <span className="truncate">{candidate.name}</span>
                  <span className="text-muted-foreground truncate text-[13px]">
                    {candidate.detail ?? candidate.email}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {notes?.filter(Boolean).map((note, index) => (
        <p key={index} className="text-muted-foreground m-0 text-[13px] leading-normal">
          {note}
        </p>
      ))}
    </>
  )
}
