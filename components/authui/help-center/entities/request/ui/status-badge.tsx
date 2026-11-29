import { REQUEST_STATUS, type RequestStatus } from "../../../shared/api/requests"
import { TONE } from "../../../shared/ui/styles"
import { ToneBadge } from "../../../shared/ui/tone-badge"

// Copyright (c) 2026 AuthUI · shared file df2fb896 · MIT License · https://authui.pro/license

const STATUS_TONE: Record<RequestStatus, keyof typeof TONE> = {
  new: "primary",
  waiting: "warning",
  progress: "info",
  solved: "success",
  closed: "neutral",
}

/** Where a request stands, as a badge. */
export function StatusBadge({ status, className }: { status: RequestStatus; className?: string }) {
  return (
    <ToneBadge tone={STATUS_TONE[status]} className={className}>
      {REQUEST_STATUS[status]}
    </ToneBadge>
  )
}
