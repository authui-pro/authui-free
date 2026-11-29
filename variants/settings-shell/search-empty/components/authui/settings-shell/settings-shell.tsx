"use client"

import { useId, type MouseEvent, type ReactNode } from "react"

import { ArrowUpRightIcon, LoaderCircleIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { cn } from "@/lib/utils"

import { SettingsSearchTonalArt } from "../illustrations/settings-search-tonal-art"
import {
  matchesQuery,
  SettingsSearchEmpty,
  SettingsSearchInput,
  useSettingsSearch,
} from "./settings-search"

// Copyright (c) 2026 AuthUI · settings-shell 1.0.0 · MIT License · https://authui.pro/license

/** One section of the settings: a link in the sidebar. */
export interface SettingsSection {
  id: string
  label: string
  href: string
  icon?: ReactNode
  /** Extra words the search finds it by ("avatar", "photo" for Profile). */
  keywords?: readonly string[]
  /** Lives elsewhere (e.g. Security in another app): an arrow, and it never becomes active. */
  external?: boolean
  /** Red, for Delete account. */
  danger?: boolean
}

/** A labelled group of sections ("Account", "Privacy & data"). */
export interface SettingsSectionGroup {
  label: string
  items: readonly SettingsSection[]
}

export interface SettingsShellProps {
  sections: readonly SettingsSectionGroup[]
  /** The section shown in the pane. */
  activeId: string
  /** The section's title and one line under it. */
  title: string
  description?: string
  /** The section's content: rows, other account blocks. */
  children: ReactNode
  /** The page header (default "Settings"). */
  heading?: string
  headingDescription?: string
  /**
   * Called instead of following the link (client-side routing with your router, or tabs without
   * URLs). Without it the links navigate normally.
   */
  onNavigate?: (id: string) => void
  /** The section has edits that aren't saved: the footer says so. */
  dirty?: boolean
  /** A save is running: the buttons are off and Save shows a spinner. */
  saving?: boolean
  /** Why the last save failed (shown in the footer). */
  error?: string | null
  onSave: () => Promise<void> | void
  /** Throws the edits away (reset your form to what was saved). */
  onCancel: () => void
  /** Words offered when nothing matches. */
  searchSuggestions?: readonly string[]
  /** Where a setting that isn't here may live, e.g. the organization's billing. */
  emptyLink?: { label: string; href: string; note?: string }
  /** The query to start with (e.g. from `?q=`). */
  defaultQuery?: string
}

/** The sidebar link of one section. */
function NavLink({
  section,
  active,
  onNavigate,
}: {
  section: SettingsSection
  active: boolean
  onNavigate?: (id: string) => void
}) {
  function click(event: MouseEvent<HTMLAnchorElement>) {
    if (!onNavigate || section.external) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    onNavigate(section.id)
  }
  return (
    <a
      href={section.href}
      onClick={click}
      aria-current={active ? "page" : undefined}
      className={cn(
        "focus-visible:ring-ring/50 flex h-8 items-center gap-2 rounded-md px-2 text-sm outline-none focus-visible:ring-3 [&_svg]:size-4 [&_svg]:flex-none",
        active
          ? "bg-muted text-foreground font-medium"
          : "text-foreground hover:bg-muted/60 [&_svg]:text-muted-foreground",
        section.danger && "text-destructive [&_svg]:text-destructive",
      )}
    >
      {section.icon}
      <span className="min-w-0 flex-1 truncate">{section.label}</span>
      {section.external && (
        <ArrowUpRightIcon aria-label="Opens elsewhere" className="text-muted-foreground size-3.5!" />
      )}
    </a>
  )
}

/**
 * The frame of a settings page: the header, the sections grouped in a sidebar (a select below
 * `md`), and the active section's pane with your blocks inside
 * and a Cancel / Save changes footer
 * . The sidebar's search filters sections by name and keywords; when nothing matches the pane says
 * where to look instead
 * .
 */
export function SettingsShell(props: SettingsShellProps) {
  const { sections, activeId, onNavigate } = props
  const all = sections.flatMap((group) => group.items)
  const search = useSettingsSearch({ defaultQuery: props.defaultQuery, shortcut: true })
  const searching = search.query.trim() !== ""
  const groups = sections
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => matchesQuery(item, search.query)),
    }))
    .filter((group) => group.items.length > 0)
  const empty = searching && groups.length === 0
  // Nothing matched: the whole list stays, dimmed, under "No sections match".
  const listed = empty ? sections : groups

  function go(section: SettingsSection | undefined) {
    if (!section) return
    if (onNavigate && !section.external) onNavigate(section.id)
    else window.location.assign(section.href)
  }

  return (
    <div className="bg-card text-card-foreground w-full overflow-hidden rounded-xl border shadow-sm">
      <header className="grid gap-1 border-b px-6 pt-6 pb-5 md:px-7">
        <h1 className="text-2xl font-semibold tracking-tight">{props.heading ?? "Settings"}</h1>
        <p className="text-muted-foreground text-sm">
          {props.headingDescription ?? "Manage your account and how the app works for you."}
        </p>
      </header>
      <div className="grid min-h-[420px] md:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="Settings" className="hidden content-start gap-0.5 border-r p-3 md:grid">
          <SettingsSearchInput search={search} shortcut className="mb-2" />
          {empty && <p className="text-muted-foreground px-2 pb-2 text-sm">No sections match.</p>}
          {listed.map((group) => (
            <div
              key={group.label}
              className={cn("grid gap-0.5", empty && "opacity-55")}
            >
              <p className="text-muted-foreground px-2 pt-3 pb-1 text-xs font-medium first:pt-1">
                {group.label}
              </p>
              {group.items.map((section) => (
                <NavLink
                  key={section.id}
                  section={section}
                  active={section.id === activeId && !section.external}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </nav>
        <div className="grid content-start gap-6 p-4 sm:p-6 md:px-8 md:pt-6 md:pb-7">
          <div className="md:hidden">
            <Select
              value={activeId}
              onValueChange={(value) => go(all.find((section) => section.id === value))}
            >
              <SelectTrigger aria-label="Section" className="w-full">
                <SelectValue>{all.find((section) => section.id === activeId)?.label}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {sections.map((group) => (
                  <SelectGroup key={group.label}>
                    <SelectLabel>{group.label}</SelectLabel>
                    {group.items.map((section) => (
                      <SelectItem key={section.id} value={section.id}>
                        {section.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>
          {empty ? (
            <SettingsSearchEmpty
              query={search.query}
              picture={<SettingsSearchTonalArt className="mb-2" />}
              suggestions={props.searchSuggestions}
              onSuggest={search.setQuery}
              onClear={() => {
                search.setQuery("")
                search.inputRef.current?.focus()
              }}
              link={props.emptyLink}
            >
              {props.emptyLink?.note}
            </SettingsSearchEmpty>
          ) : (
            <SectionPane {...props} />
          )}
        </div>
      </div>
    </div>
  )
}
/** The active section: its title, your content and the footer. */
function SectionPane(props: SettingsShellProps) {
  const id = useId()
  return (
    <section aria-labelledby={`${id}-title`} className="grid content-start gap-6">
      <header className="grid gap-1 border-b pb-5">
        <h2 id={`${id}-title`} className="text-lg font-semibold">
          {props.title}
        </h2>
        {props.description && <p className="text-muted-foreground text-sm">{props.description}</p>}
      </header>
      {props.children}
      <SaveFooter {...props} />
    </section>
  )
}

/** The section's footer: what is going on (unsaved, failed) on the left, Cancel / Save on the right. */
function SaveFooter({
  dirty = false,
  saving = false,
  error,
  onSave,
  onCancel,
}: SettingsShellProps) {
  return (
    <footer className="flex flex-wrap items-center gap-3 border-t pt-4">
      <p
        role={error ? "alert" : "status"}
        className={cn(
          "min-w-0 flex-1 text-sm",
          error ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {error ?? (dirty ? "You have unsaved changes." : "")}
      </p>
      <div className="ml-auto flex gap-2">
        <Button type="button" variant="outline" disabled={!dirty || saving} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" disabled={!dirty || saving} onClick={() => void onSave()}>
          {saving && (
            <LoaderCircleIcon className="size-4 animate-spin" />
          )}
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </footer>
  )
}
