import { Button } from "@/components/ui/button"

import { Notice } from "./checkout-parts"

// Copyright (c) 2026 AuthUI · shared file 834c648b · MIT License · https://authui.pro/license

/** The toast after the trial starts: when it ends, when we remind, a next step. */
export function TrialStartedNotice({
  plan,
  ends,
  remind,
  onInviteTeam,
  className,
}: {
  plan: string
  ends: string
  remind: string
  onInviteTeam?: () => void
  className?: string
}) {
  return (
    <Notice
      title={`${plan} trial started`}
      className={className}
      action={
        onInviteTeam && (
          <Button type="button" variant="outline" size="sm" onClick={onInviteTeam}>
            Invite team
          </Button>
        )
      }
    >
      Ends {ends}. We&apos;ll remind you on {remind}.
    </Notice>
  )
}
