import type { WebhookEventType } from "../api-kit/types"

// Copyright (c) 2026 AuthUI · shared file 8858c55e · MIT License · https://authui.pro/license

/** An event type with what the pickers show about it. */
export interface EventTypeInfo extends WebhookEventType {
  /** The object in `data`: "invoice". */
  object?: string
  /** Events usually subscribed together with this one: ["invoice.payment_failed"]. */
  pairedWith?: readonly string[]
}

/** An endpoint's events when it receives every event, including ones added later. */
export const ALL_EVENTS = "*"

/** Event types of one group ("invoice.*"), in the order they were given. */
export interface EventGroup {
  /** "invoice". */
  id: string
  /** "Invoices"; the id capitalized when no label is given ("Invoice", "Payment method"). */
  label: string
  types: readonly EventTypeInfo[]
}

/** The group of an event type: its `group`, or the part before the first dot. */
export function groupIdOf(type: WebhookEventType): string {
  return type.group ?? type.type.split(".")[0] ?? type.type
}

const capitalized = (id: string) => id.charAt(0).toUpperCase() + id.slice(1).replaceAll("_", " ")

/**
 * Event types grouped by `groupIdOf`, groups in order of first appearance; `labels` names them
 * (`{ user: "Users" }`).
 */
export function groupEvents(
  types: readonly EventTypeInfo[],
  labels: Readonly<Record<string, string>> = {},
): EventGroup[] {
  const groups = new Map<string, EventTypeInfo[]>()
  for (const type of types) {
    const id = groupIdOf(type)
    groups.set(id, [...(groups.get(id) ?? []), type])
  }
  return [...groups].map(([id, list]) => ({
    id,
    label: labels[id] ?? capitalized(id),
    types: list,
  }))
}

/** The events of an endpoint as the pickers hold them: all (`["*"]`) or a set of types. */
export function splitEvents(events: readonly string[]): { all: boolean; types: Set<string> } {
  return {
    all: events.includes(ALL_EVENTS),
    types: new Set(events.filter((type) => type !== ALL_EVENTS)),
  }
}

/** Whether an event type matches a search: its name, description or group (any case). */
export function matchesQuery(type: EventTypeInfo, group: EventGroup, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [type.type, type.description, group.id, group.label].some((text) =>
    text.toLowerCase().includes(q),
  )
}

/** A checkbox's state: on, off, or some of a group ("mixed"). */
export type CheckState = boolean | "mixed"

/** How many of the types (a group's) are selected, and their checkbox's state. */
export function groupState(
  group: { types: readonly WebhookEventType[] },
  selected: ReadonlySet<string>,
) {
  const count = group.types.filter((type) => selected.has(type.type)).length
  const state: CheckState =
    count === 0 ? false : count === group.types.length ? true : ("mixed" as const)
  return { count, state }
}

/** The selection with a group's types all added (`on`) or all removed. */
export function setGroup(
  selected: ReadonlySet<string>,
  types: readonly WebhookEventType[],
  on: boolean,
): Set<string> {
  const next = new Set(selected)
  for (const type of types) {
    if (on) next.add(type.type)
    else next.delete(type.type)
  }
  return next
}

/** The selection with one type flipped (or set, with `on`). */
export function toggleType(selected: ReadonlySet<string>, type: string, on?: boolean): Set<string> {
  const next = new Set(selected)
  if (on ?? !next.has(type)) next.add(type)
  else next.delete(type)
  return next
}

/** The selected types in catalog order (what Save hands your backend). */
export function orderedSelection(
  types: readonly WebhookEventType[],
  selected: ReadonlySet<string>,
): string[] {
  return types.filter((type) => selected.has(type.type)).map((type) => type.type)
}

/** "Save 6 events", "Save 1 event", "Save all events". */
export function saveLabel(count: number, all: boolean): string {
  if (all) return "Save all events"
  return `Save ${String(count)} ${count === 1 ? "event" : "events"}`
}

/**
 * An event as your endpoint gets it, built from a type's example `data`. `envelope: "short"`
 * keeps type, created and data only (inline examples).
 */
export function exampleEvent(
  type: EventTypeInfo,
  {
    id = "evt_01JD8X4K2M9QF7",
    apiVersion,
    created = 1795775402,
    envelope = "full",
  }: { id?: string; apiVersion?: string; created?: number; envelope?: "full" | "short" } = {},
): Record<string, unknown> {
  const data = type.example ?? {}
  if (envelope === "short") return { type: type.type, created, data }
  return {
    id,
    type: type.type,
    ...(apiVersion && { api_version: apiVersion }),
    created,
    data,
  }
}
