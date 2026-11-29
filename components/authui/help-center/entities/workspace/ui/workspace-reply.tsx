"use client"

import { useHelpCenterWorkspace } from "../model/session"
import { supportHours } from "../model/support-plan"

// Copyright (c) 2026 AuthUI · shared file 65c0b72e · MIT License · https://authui.pro/license

/**
 * "Replies within 1 hour · Mon–Fri 09:00–21:00": the picked workspace's promise, for a server
 * page (Overview) to show.
 */
export function WorkspaceReply() {
  const { support } = useHelpCenterWorkspace().workspace
  return (
    <>
      Replies within {support.reply} · {supportHours(support)}
    </>
  )
}
