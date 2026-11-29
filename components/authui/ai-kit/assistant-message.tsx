import type { ReactNode } from "react"

import { Message, MessageContent } from "@/components/ai-elements/message"
import { cn } from "@/lib/utils"

import { AssistantAvatar } from "./assistant-avatar"

// Copyright (c) 2026 AuthUI · shared file c1b43682 · MIT License · https://authui.pro/license

/**
 * An assistant's answer as AI Elements draws it (`Message` + `MessageContent`), with the
 * assistant's avatar on the left. `children` is the answer (e.g. AI Elements'
 * `<MessageResponse>{text}</MessageResponse>`); `footer` sits under it (actions, a form), aligned
 * with the text.
 */
export function AssistantMessage({
  children,
  footer,
  avatar,
  className,
}: {
  children: ReactNode
  footer?: ReactNode
  /** Your assistant's logo instead of the sparkle. */
  avatar?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex w-full gap-3", className)}>
      <AssistantAvatar>{avatar}</AssistantAvatar>
      <Message from="assistant" className="max-w-none min-w-0 flex-1 gap-2 pt-0.5">
        <MessageContent className="w-full leading-relaxed">{children}</MessageContent>
        {footer}
      </Message>
    </div>
  )
}
