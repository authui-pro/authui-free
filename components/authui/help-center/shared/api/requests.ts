import { requestHref } from "../config/routes"
import { GUIDES, type GuideLink } from "./guides"
import type { PersonId } from "./people"

// Copyright (c) 2026 AuthUI · shared file c32a2049 · MIT License · https://authui.pro/license

/** A request's priority. Three levels on purpose: Urgent is for production outages. */
export type Priority = "low" | "normal" | "urgent"

/** What each priority is called. */
export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Low",
  normal: "Normal",
  urgent: "Urgent",
}

/** Where a request stands: solved can be reopened by a reply for 14 days, then it is closed. */
export type RequestStatus = "new" | "waiting" | "progress" | "solved" | "closed"

/** What each status is called. */
export const REQUEST_STATUS: Record<RequestStatus, string> = {
  new: "New",
  waiting: "Waiting on you",
  progress: "In progress",
  solved: "Solved",
  closed: "Closed",
}

/** What a request is about (the form's first choice). */
export type Topic = "billing" | "sso" | "teams" | "api" | "security" | "other"

/** A topic, and the team that answers it. */
export interface TopicInfo {
  id: Topic
  label: string
  team: string
}

/** Topics, and the team that answers each. */
export const TOPICS: readonly TopicInfo[] = [
  { id: "billing", label: "Billing & plans", team: "Billing" },
  { id: "sso", label: "Sign-in & SSO", team: "Sign-in" },
  { id: "teams", label: "Teams & roles", team: "Accounts" },
  { id: "api", label: "API & integrations", team: "API" },
  { id: "security", label: "Security & privacy", team: "Security" },
  { id: "other", label: "Something else", team: "support" },
]

/**
 * A file attached to a message: `file` while it is only picked (not uploaded yet), `href` where an
 * uploaded one downloads from.
 */
export interface Attachment {
  name: string
  size: string
  file?: File
  href?: string
}

/** A support request in the list. */
export interface SupportRequest {
  id: string
  subject: string
  status: RequestStatus
  priority: Priority
  /** The topic's label ("API & integrations"). */
  topic: string
  /** Who opened it, and when: a time today ("14:02"), else a day ("Nov 25"). See `openedLine`. */
  openedBy: PersonId
  openedAt: string
  /** Teammates in CC: they see it and get its updates. */
  cc: readonly PersonId[]
  workspaceId: string
  /** The last change, for the list: "25 min ago", "Today 09:12" or "Nov 24". */
  updated: string
  /** The latest activity, one line ("Dana from API replied 25 min ago"). */
  activity: string
  agent: PersonId
  href: string
  /** How the user rated the answer, once solved. */
  rating?: "good" | "bad"
}

/** The request the thread page shows. */
const WEBHOOK_REQUEST: SupportRequest = {
  id: "4832",
  subject: "Webhook signatures fail after we rotated the secret",
  status: "waiting",
  priority: "normal",
  topic: "API & integrations",
  openedBy: "JL",
  openedAt: "14:02",
  cc: ["AK"],
  workspaceId: "example-labs",
  updated: "25 min ago",
  activity: "Dana from API replied 25 min ago",
  agent: "DP",
  href: requestHref("4832"),
}

/** A teammate's request the user is in CC on: live chat is about it. */
export const SSO_REQUEST: SupportRequest = {
  id: "4807",
  subject: "SSO sign-in loops back to the login page",
  status: "progress",
  priority: "normal",
  topic: "Sign-in & SSO",
  openedBy: "AK",
  openedAt: "Nov 25",
  cc: ["JL"],
  workspaceId: "example-labs",
  updated: "Today 09:12",
  activity: "Rafael posted a workaround · 09:12",
  agent: "RS",
  href: requestHref("4807"),
}

/** The user's requests (opened or in CC), newest first: 2 open, 4 solved or closed. */
export const REQUESTS: readonly SupportRequest[] = [
  WEBHOOK_REQUEST,
  SSO_REQUEST,
  {
    id: "4790",
    subject: "Remove a seat from our plan",
    status: "solved",
    priority: "normal",
    topic: "Billing & plans",
    openedBy: "JL",
    openedAt: "Nov 22",
    cc: [],
    workspaceId: "example-labs",
    updated: "Nov 24",
    activity: "Solved Nov 24 · rated Good",
    agent: "MC",
    href: requestHref("4790"),
    rating: "good",
  },
  {
    id: "4755",
    subject: "Webhook deliveries show 401 from our endpoint",
    status: "solved",
    priority: "normal",
    topic: "API & integrations",
    openedBy: "JL",
    openedAt: "Nov 18",
    cc: [],
    workspaceId: "example-labs",
    updated: "Nov 19",
    activity: "Solved Nov 19",
    agent: "DP",
    href: requestHref("4755"),
  },
  {
    id: "4731",
    subject: "Passkey prompt doesn't appear in Firefox",
    status: "solved",
    priority: "normal",
    topic: "Sign-in & SSO",
    openedBy: "JL",
    openedAt: "Nov 12",
    cc: [],
    workspaceId: "example-labs",
    updated: "Nov 13",
    activity: "Solved Nov 13",
    agent: "RS",
    href: requestHref("4731"),
  },
  {
    id: "4702",
    subject: "Export the October audit log through the API",
    status: "closed",
    priority: "normal",
    topic: "API & integrations",
    openedBy: "JL",
    openedAt: "Nov 3",
    cc: [],
    workspaceId: "example-labs",
    updated: "Nov 18",
    activity: "Closed Nov 18",
    agent: "DP",
    href: requestHref("4702"),
  },
]

/** A teammate's request the user isn't in CC on: only owners see it (in "All in Example Labs"). */
export const TEAM_REQUEST: SupportRequest = {
  id: "4815",
  subject: "Add a second billing contact",
  status: "progress",
  priority: "low",
  topic: "Billing & plans",
  openedBy: "SO",
  openedAt: "Nov 24",
  cc: [],
  workspaceId: "example-labs",
  updated: "Nov 25",
  activity: "Mia from Billing replied · Nov 25",
  agent: "MC",
  href: requestHref("4815"),
}

/** Every request of the workspace, newest first: what its owners can list. */
export const WORKSPACE_REQUESTS: readonly SupportRequest[] = [
  WEBHOOK_REQUEST,
  SSO_REQUEST,
  TEAM_REQUEST,
  ...REQUESTS.slice(2),
]

/** One entry of a request's thread: a message, or an event line between messages. */
export type ThreadEntry =
  | {
      kind: "message"
      id: string
      from: PersonId
      /** Shown time ("14:20 · 25 min ago"), machine time, and the tooltip's full time. */
      time: string
      dateTime: string
      fullTime: string
      agent: boolean
      body: string
      attachments?: readonly Attachment[]
      guide?: GuideLink
    }
  | { kind: "event"; id: string; text: string }

const WEBHOOK_DETAILS =
  "We rotated the webhook signing secret at 09:30. Since then every delivery fails our signature check ('No matching signature'). Events sent before 09:30 still verify. We use the Node SDK 4.2."
const WEBHOOK_ATTACHMENT: Attachment = { name: "evt_9f3c-headers.txt", size: "2 KB" }

/** Request #4832: what the user wrote and its thread. */
export const REQUEST_4832 = {
  request: WEBHOOK_REQUEST,
  details: WEBHOOK_DETAILS,
  attachments: [WEBHOOK_ATTACHMENT] as readonly Attachment[],
  /** When it was opened, in full ("Nov 26, 2026, 14:02 Berlin time"). */
  openedAt: "Nov 26, 2026, 14:02 Berlin time",
  cc: WEBHOOK_REQUEST.cc,
  firstReply: "First reply in 18 min (14:02 → 14:20). Team plan target: 1 hour.",
  thread: [
    {
      kind: "message",
      id: "m1",
      from: "JL",
      time: "14:02",
      dateTime: "2026-11-26T14:02:00+01:00",
      fullTime: "Nov 26, 2026, 14:02 Berlin time",
      agent: false,
      body: WEBHOOK_DETAILS,
      attachments: [WEBHOOK_ATTACHMENT],
    },
    { kind: "event", id: "e1", text: "Dana Park from API joined · 14:18" },
    {
      kind: "message",
      id: "m2",
      from: "DP",
      time: "14:20 · 25 min ago",
      dateTime: "2026-11-26T14:20:00+01:00",
      fullTime: "Nov 26, 2026, 14:20 Berlin time",
      agent: true,
      body: "Thanks, Jamie. For 24 hours after a rotation we sign each event with both secrets, so the header carries two v1 signatures. Node SDK 4.2 checks only the first one. Update to 4.3, which checks each, and reply here: I'll replay every delivery that failed since 09:30.",
      guide: GUIDES.rotateSecret,
    },
  ] satisfies ThreadEntry[] as readonly ThreadEntry[],
}
