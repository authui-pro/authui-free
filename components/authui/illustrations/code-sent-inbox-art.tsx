import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { ArtRoot, Avatar, FLOAT, Mark, Muted, UnreadDot } from "./product-art-parts"

// Copyright (c) 2026 AuthUI · shared file ad82fe7c · MIT License · https://authui.pro/license

/**
 * "Check your email" for a code: the inbox, with the code's email just in at the top (unread,
 * raised) over two older ones. `compact` keeps two rows, for the head of a form; `subject` is the
 * new email's subject (a link to confirm instead of a code, say).
 */
export function CodeSentInboxArt({
  compact = false,
  subject = "Your sign-up code",
  className,
  ...props
}: ComponentProps<"div"> & { compact?: boolean; subject?: string }) {
  return (
    <ArtRoot className={className} {...props}>
      <div className="grid w-60 gap-1.5">
        <InboxRow hot avatar={<Mark />} sender="Acme" subject={subject} when="now" />
        <InboxRow
          avatar={<Avatar size="xs">MK</Avatar>}
          sender="Maya Kovács"
          subject="Re: launch checklist"
          when="9:12"
        />
        {!compact && (
          <InboxRow
            avatar={<Avatar size="xs">LS</Avatar>}
            sender="Lena Sato"
            subject="Design review notes"
            when="Mon"
          />
        )}
      </div>
    </ArtRoot>
  )
}

function InboxRow({
  hot = false,
  avatar,
  sender,
  subject,
  when,
}: {
  hot?: boolean
  avatar: ReactNode
  sender: string
  subject: string
  when: string
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-2xl px-3 py-2",
        hot ? FLOAT : "bg-card ring-foreground/10 opacity-60 ring-1",
      )}
    >
      {avatar}
      <span className="grid min-w-0 flex-1">
        <span className="inline-flex items-center gap-1.5">
          <b className={hot ? "font-semibold" : "font-medium"}>{sender}</b>
          {hot && <UnreadDot />}
        </span>
        <Muted className="truncate">{subject}</Muted>
      </span>
      <Muted>{when}</Muted>
    </div>
  )
}
