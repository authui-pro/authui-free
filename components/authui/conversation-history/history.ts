/** One chat in the history, as your backend lists it. */
// Copyright (c) 2026 AuthUI · shared file a05121d6 · MIT License · https://authui.pro/license

export interface ChatSummary {
  id: string
  title: string
  /** The start of the last message (shown in the manage dialog, searched there). */
  snippet?: string
  /** When the chat last changed: a `Date` or an ISO string. */
  updatedAt: Date | string
  /** Pinned chats sit in their own section at the top. */
  pinned?: boolean
}

/** A share link of a chat, as `onShare` returns it. */
export interface ChatShareLink {
  url: string
  /** A line under the link: "Already shared Nov 28 · Anyone with link · expires Dec 28, 2026". */
  note?: string
}

/** A section of the history list. */
export interface ChatGroup {
  id: "pinned" | "today" | "yesterday" | "week" | "month" | "older"
  label: string
  chats: ChatSummary[]
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const toDate = (value: Date | string) => (typeof value === "string" ? new Date(value) : value)

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/** Whole calendar days from `date` to `now` (0 = today). */
function daysAgo(date: Date, now: Date) {
  return Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000)
}

const clock = (date: Date) => `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`

function day(date: Date, now: Date) {
  const label = `${MONTHS[date.getMonth()]} ${date.getDate()}`
  return date.getFullYear() === now.getFullYear() ? label : `${label}, ${date.getFullYear()}`
}

/**
 * A chat's time: "10:38" today and yesterday, else "Nov 24" (`short`, the sidebar); "Today, 10:38",
 * "Yesterday", "Nov 24" (`long`, the manage dialog).
 */
export function chatTime(value: Date | string, now: Date, style: "short" | "long" = "short") {
  const date = toDate(value)
  const days = daysAgo(date, now)
  if (style === "short") return days <= 1 ? clock(date) : day(date, now)
  if (days === 0) return `Today, ${clock(date)}`
  if (days === 1) return "Yesterday"
  return day(date, now)
}

/** Newest first. */
export function sortChats(chats: readonly ChatSummary[]) {
  return [...chats].sort((a, b) => toDate(b.updatedAt).getTime() - toDate(a.updatedAt).getTime())
}

/**
 * The sidebar's sections: Pinned (when `pinning`), Today, Yesterday, Previous 7 days, Previous 30
 * days, Older; empty sections are left out.
 */
export function groupChats(chats: readonly ChatSummary[], now: Date, pinning = true): ChatGroup[] {
  const groups: ChatGroup[] = [
    { id: "pinned", label: "Pinned", chats: [] },
    { id: "today", label: "Today", chats: [] },
    { id: "yesterday", label: "Yesterday", chats: [] },
    { id: "week", label: "Previous 7 days", chats: [] },
    { id: "month", label: "Previous 30 days", chats: [] },
    { id: "older", label: "Older", chats: [] },
  ]
  const [pinned, today, yesterday, week, month, older] = groups
  for (const chat of sortChats(chats)) {
    const days = daysAgo(toDate(chat.updatedAt), now)
    const group =
      pinning && chat.pinned
        ? pinned
        : days <= 0
          ? today
          : days === 1
            ? yesterday
            : days <= 7
              ? week
              : days <= 30
                ? month
                : older
    group?.chats.push(chat)
  }
  return groups.filter((group) => group.chats.length > 0)
}

/** Chats whose title (and snippet, with `snippets`) contains `query`, ignoring case. */
export function searchChats(chats: readonly ChatSummary[], query: string, snippets = false) {
  const q = query.trim().toLowerCase()
  if (!q) return [...chats]
  return chats.filter(
    (chat) =>
      chat.title.toLowerCase().includes(q) ||
      (snippets && (chat.snippet ?? "").toLowerCase().includes(q)),
  )
}

/**
 * "Chats are kept up to 90 days (Example Inc. limit, set by Sam Lee)." — the retention note.
 */
export function retentionSentence(days: number, workspace?: string, setBy?: string) {
  const limit = workspace ? ` (${workspace} limit${setBy ? `, set by ${setBy}` : ""})` : ""
  return `Chats are kept up to ${String(days)} days${limit}.`
}
