"use client"

import { useId, useState } from "react"

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { NOTIFICATIONS } from "../../../shared/api/notifications"
import { HELP_CENTER_PAGES } from "../../../shared/config/routes"
import { HelpCenterLink } from "../../../shared/lib/navigation"
import { BellGlyph } from "../../../shared/ui/icons"
import { ICON_BUTTON } from "./icon-button"

// Copyright (c) 2026 AuthUI · shared file e055e17f · MIT License · https://authui.pro/license

export function NotificationsBell() {
  const [read, setRead] = useState(false)
  const titleId = useId()
  const unread = read ? 0 : NOTIFICATIONS.filter((n) => n.unread).length
  return (
    <Popover>
      <PopoverTrigger
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className={ICON_BUTTON}
      >
        <BellGlyph />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="bg-primary text-primary-foreground absolute -top-1 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-xs leading-none font-semibold"
          >
            {unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        role="dialog"
        aria-labelledby={titleId}
        align="end"
        className="bg-background w-[min(20rem,calc(100vw-1.5rem))] gap-0 p-0"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <h2 id={titleId} className="text-sm font-semibold">
            Notifications
          </h2>
          <button
            type="button"
            // Not `disabled`: focus stays on it once everything is read.
            aria-disabled={unread === 0 || undefined}
            onClick={() => setRead(true)}
            className="text-primary focus-visible:ring-ring/50 rounded-sm text-[13px] font-medium outline-none hover:underline focus-visible:ring-3 aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
            Mark all read
          </button>
        </div>
        <ul>
          {NOTIFICATIONS.map((notification) => {
            const isUnread = notification.unread && !read
            return (
              <li key={notification.id} className="border-t">
                <HelpCenterLink
                  href={notification.href}
                  className="hover:bg-muted focus-visible:bg-muted grid grid-cols-[8px_1fr] gap-x-2.5 gap-y-0.5 px-4 py-2.5 outline-none"
                >
                  <span
                    aria-hidden="true"
                    className={cn("mt-1.5 size-2 rounded-full", isUnread && "bg-primary")}
                  />
                  <span className="text-sm font-medium">
                    {notification.title}
                    {isUnread && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="text-muted-foreground col-start-2 text-xs">
                    {notification.detail}
                  </span>
                </HelpCenterLink>
              </li>
            )
          })}
        </ul>
        <HelpCenterLink
          href={HELP_CENTER_PAGES.notifications.href}
          className="hover:bg-muted focus-visible:bg-muted block border-t px-4 py-2.5 text-[13px] font-medium outline-none"
        >
          Notification settings
        </HelpCenterLink>
      </PopoverContent>
    </Popover>
  )
}
