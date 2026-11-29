import { incidentHref } from "../config/routes"
import { REQUEST_4832, SSO_REQUEST } from "./requests"
import { INCIDENT } from "./status"

// Copyright (c) 2026 AuthUI · shared file 88f03cef · MIT License · https://authui.pro/license

/** A notification in the bell. */
export interface SupportNotification {
  id: string
  title: string
  detail: string
  unread: boolean
  href: string
}

/** The bell: one unread. */
export const NOTIFICATIONS: readonly SupportNotification[] = [
  {
    id: "n1",
    title: "Dana Park replied on #4832",
    detail: "Webhook signatures fail after we rotated the secret · 25 min ago",
    unread: true,
    href: REQUEST_4832.request.href,
  },
  {
    id: "n2",
    title: "Rafael Santos updated #4807",
    detail: "Posted a workaround · 09:12",
    unread: false,
    href: SSO_REQUEST.href,
  },
  {
    id: "n3",
    title: "Incident resolved",
    detail: "Webhook deliveries delayed · Nov 21",
    unread: false,
    href: incidentHref(INCIDENT.date),
  },
]
