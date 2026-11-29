/** A monitored part of the product: uptime over 90 days, the day index of a degraded day. */
// Copyright (c) 2026 AuthUI · shared file c9bdf1d4 · MIT License · https://authui.pro/license

export interface StatusComponent {
  name: string
  uptime: string
  degradedDay?: number
}

/** System status: every component is operational now. */
export const STATUS = {
  summary: "All systems operational",
  detail: "Checked every minute from 4 regions. Last incident 5 days ago.",
  note: "Planned maintenance isn't counted as downtime.",
  components: [
    { name: "Sign-in", uptime: "100%" },
    { name: "Dashboard", uptime: "100%" },
    { name: "API", uptime: "100%" },
    { name: "Webhooks", uptime: "99.97%", degradedDay: 84 },
    { name: "Email delivery", uptime: "100%" },
  ] satisfies StatusComponent[] as readonly StatusComponent[],
}

/** The next planned maintenance (times in the user's zone). */
export const UPCOMING_MAINTENANCE = {
  title: "Database upgrade",
  when: "Thu Dec 3 · 07:00–07:15 Berlin time",
  detail: "Dashboard read-only. API and webhooks unaffected.",
}

/** A stage of an incident, in order: investigating → identified → monitoring → resolved. */
export type IncidentStage = "investigating" | "identified" | "monitoring" | "resolved"

/** What each stage is called. */
export const INCIDENT_STAGE: Record<IncidentStage, string> = {
  investigating: "Investigating",
  identified: "Identified",
  monitoring: "Monitoring",
  resolved: "Resolved",
}

/** An update posted during an incident. */
export interface IncidentUpdate {
  id: string
  stage: IncidentStage
  /** "15:52" (the user's zone), and the moment for `<time dateTime>`. */
  time: string
  dateTime: string
  text: string
}

/** The Nov 21 incident (times in the user's zone, Berlin). */
export const INCIDENT = {
  title: "Webhook deliveries delayed",
  /** The day: its URL (`incidentHref`) and `<time dateTime>`. */
  date: "2026-11-21",
  when: "Nov 21, 2026 · 15:08–15:52 Berlin time",
  impact: "Degraded performance",
  /** When the impact began (before it was detected at the first update). */
  started: "~14:50",
  duration: "44 min",
  minutes: 44,
  summary: "A stopped queue worker delayed deliveries. No events were lost.",
  affected: "Webhooks",
  notAffected: "API, Dashboard, Sign-in, Email",
  events: "1,240 delayed · 0 lost",
  /** Newest first. */
  updates: [
    {
      id: "u4",
      stage: "resolved",
      time: "15:52",
      dateTime: "2026-11-21T15:52:00+01:00",
      text: "Deliveries are back to normal. All 1,240 queued events were sent in order. No events were lost.",
    },
    {
      id: "u3",
      stage: "monitoring",
      time: "15:31",
      dateTime: "2026-11-21T15:31:00+01:00",
      text: "A replacement worker is draining the queue. Delay is down to 3 minutes.",
    },
    {
      id: "u2",
      stage: "identified",
      time: "15:14",
      dateTime: "2026-11-21T15:14:00+01:00",
      text: "One queue worker stopped after a memory limit change. Events are stored and will be delivered.",
    },
    {
      id: "u1",
      stage: "investigating",
      time: "15:08",
      dateTime: "2026-11-21T15:08:00+01:00",
      text: "Webhook deliveries are arriving 10–20 minutes late. The API and dashboard are not affected.",
    },
  ] satisfies IncidentUpdate[] as readonly IncidentUpdate[],
}
