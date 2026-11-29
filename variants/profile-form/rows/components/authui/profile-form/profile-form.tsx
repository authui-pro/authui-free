"use client"

import { useId, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { LinksSignpostInkArt } from "../illustrations/links-signpost-ink-art"
import { SavedHint } from "../profile-kit/settings-card"
import { CardHeader, SettingsCard } from "../profile-kit/settings-card"
import { FormError } from "../profile-kit/settings-card"
import { errorMessage } from "../profile-kit/settings-error"
import { isFullUrl, LinksEditor, NoLinks } from "./profile-fields"
import { overLimit } from "./profile-fields"
import { TextField } from "./profile-fields"

// Copyright (c) 2026 AuthUI · profile-form 1.0.0 · MIT License · https://authui.pro/license

export { SettingsError } from "../profile-kit/settings-error"

/** The profile the form edits. */
export interface Profile {
  /** The full name: always there, required. */
  name: string
  /** A shorter name shown in comments and @mentions. */
  displayName: string
  /** Plain text about the person. */
  bio: string
  /** Full URLs, in the order the person chose. */
  links: string[]
}

type Key = keyof Profile

/** The words the form shows; every one has a default. */
export interface ProfileFormTexts {
  title: string
  description: string
  nameHint: string
  displayNameHint: string
  bioHint: string
}

const TEXTS: ProfileFormTexts = {
  title: "Profile",
  description: "Edit one field at a time. Each change saves on its own.",
  nameHint: "Your full name",
  displayNameHint: "Shown in comments and @mentions.",
  bioHint: "Plain text. Add links below.",
}

/** What a server error code says to the person. */
const MESSAGES = {
  invalid: "Some of this isn't valid. Check the fields and try again.",
  rate_limited: "Too many changes. Try again in a moment.",
}

export interface ProfileFormProps {
  /** The saved profile (missing fields count as empty). */
  defaultValues: Partial<Profile> & { name: string }
  /** Limits: characters for text, how many links (defaults 30, 160, 5). */
  limits?: Partial<{ displayName: number; bio: number; links: number }>
  texts?: Partial<ProfileFormTexts>
  /** Read-only, e.g. when your identity provider manages the profile: `true`, or the reason. */
  disabled?: boolean | string
  /**
   * Saves one field as soon as it is finished.
   * Throw `{ code: "invalid" | "rate_limited" | … }` (or `SettingsError`) to show why it failed.
   */
  onSave: (patch: Partial<Profile>) => Promise<void> | void
}

function filled(values: ProfileFormProps["defaultValues"]): Profile {
  return {
    name: values.name,
    displayName: values.displayName ?? "",
    bio: values.bio ?? "",
    links: [...(values.links ?? [])],
  }
}

function same(a: Profile[Key], b: Profile[Key]) {
  return Array.isArray(a) && Array.isArray(b) ? a.join("\n") === b.join("\n") : a === b
}

/**
 * The profile part of a settings page: full name
 * , display name
 * , bio
 * , links
 * . Nothing goes to your backend until a field is valid.
 */
export function ProfileForm(props: ProfileFormProps) {
  const id = useId()
  const texts = { ...TEXTS, ...props.texts }
  const limits = { displayName: 30, bio: 160, links: 5, ...props.limits }
  const [saved, setSaved] = useState(() => filled(props.defaultValues))
  const [values, setValues] = useState(saved)
  const [pending, setPending] = useState<Key | "all" | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState<Key | null>(null)
  const [open, setOpen] = useState<Key | null>(null)
  const locked = props.disabled !== undefined && props.disabled !== false
  const busy = locked || pending !== null

  /** Each field's problem, if any: an empty name, over a limit, a link that isn't a full URL. */
  const problems: Partial<Record<Key, string>> = {}
  if (!values.name.trim()) problems.name = "Enter your name. It can't be empty."
  const longName = overLimit(values.displayName, limits.displayName)
  if (longName) problems.displayName = longName
  const longBio = overLimit(values.bio, limits.bio)
  if (longBio) problems.bio = longBio
  if (values.links.some((link) => link.trim() !== "" && !isFullUrl(link)))
    problems.links = "Enter a full URL, like https://example.com"

  function set<K extends Key>(key: K, value: Profile[K]) {
    setValues((now) => ({ ...now, [key]: value }))
    setNotice(null)
    setJustSaved(null)
  }

  /** Sends `patch`; on success it becomes the saved profile. */
  async function save(patch: Partial<Profile>, key: Key | "all") {
    if (patch.links) patch = { ...patch, links: patch.links.filter((link) => link.trim() !== "") }
    setPending(key)
    setNotice(null)
    try {
      await props.onSave(patch)
      setSaved((now) => ({ ...now, ...patch }))
      setValues((now) => ({ ...now, ...patch }))
      if (key !== "all") setJustSaved(key)
      return true
    } catch (caught) {
      setNotice(errorMessage(caught, MESSAGES))
      return false
    } finally {
      setPending(null)
    }
  }

  const noLinksArt = <LinksSignpostInkArt />
  const fields: Partial<Record<Key, ReactNode>> = {
    name: (
      <TextField
        id={`${id}-name`}
        label="Full name"
        value={values.name}
        onChange={(value) => set("name", value)}
        error={problems.name}
        required
        autoComplete="name"
        disabled={busy}
      />
    ),
    displayName: (
      <TextField
        id={`${id}-display-name`}
        label="Display name"
        value={values.displayName}
        onChange={(value) => set("displayName", value)}
        limit={limits.displayName}
        counter
        hint={texts.displayNameHint}
        error={problems.displayName}
        autoComplete="nickname"
        disabled={busy}
      />
    ),
    bio: (
      <TextField
        id={`${id}-bio`}
        label="Bio"
        multiline
        value={values.bio}
        onChange={(value) => set("bio", value)}
        limit={limits.bio}
        counter
        hint={texts.bioHint}
        error={problems.bio}
        disabled={busy}
      />
    ),
    links: (
      <LinksEditor
        id={`${id}-links`}
        links={values.links}
        onChange={(links) => set("links", links)}
        limit={limits.links}
        sortable
        empty={<NoLinks art={noLinksArt} disabled={busy} onAdd={() => set("links", [""])} />}
        disabled={busy}
      />
    ),
  }

  const reason = typeof props.disabled === "string" ? props.disabled : null

  /** What a closed row shows. */
  const shown: Record<Key, string> = {
    name: saved.name,
    displayName: saved.displayName || "Not set",
    bio: saved.bio || "Not set",
    links:
      saved.links.map((link) => link.replace(/^https?:\/\//, "").replace(/\/$/, "")).join(", ") ||
      "None yet",
  }
  const titles: Record<Key, [string, string]> = {
    name: ["Name", texts.nameHint],
    displayName: ["Display name", texts.displayNameHint],
    bio: ["Bio", `Up to ${String(limits.bio)} characters`],
    links: ["Links", `${String(saved.links.length)} of ${String(limits.links)} added`],
  }

  function close(key: Key) {
    setValues((now) => ({ ...now, [key]: saved[key] }))
    setOpen(null)
    setNotice(null)
  }

  return (
    <SettingsCard labelledBy={`${id}-title`} className="max-w-2xl">
      <CardHeader id={`${id}-title`} title={texts.title} description={texts.description} />
      {(notice || reason) && (
        <div className="px-6 pb-4">
          <FormError>{notice ?? reason}</FormError>
        </div>
      )}
      <ul className="divide-y border-t">
        {(Object.keys(fields) as Key[]).map((key) => {
          const [title, hint] = titles[key]
          if (open === key)
            return (
              <li key={key} className="bg-muted/40 grid gap-4 px-6 py-4">
                <form
                  className="grid gap-4"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    if (problems[key] || same(values[key], saved[key])) return
                    if (await save({ [key]: values[key] } as Partial<Profile>, key)) setOpen(null)
                  }}
                >
                  {fields[key]}
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={pending === key}
                      onClick={() => close(key)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={
                        pending === key || Boolean(problems[key]) || same(values[key], saved[key])
                      }
                    >
                      {pending === key ? "Saving…" : "Save"}
                    </Button>
                  </div>
                </form>
              </li>
            )
          return (
            <li key={key} className="flex items-center justify-between gap-4 px-6 py-4">
              <div className="grid min-w-0 gap-0.5">
                <p className="text-sm font-medium">{title}</p>
                <p className="text-muted-foreground text-sm">{hint}</p>
              </div>
              <div className="flex min-w-0 items-center gap-3">
                {justSaved === key && <SavedHint />}
                <span className="text-muted-foreground line-clamp-2 max-w-56 text-right text-sm">
                  {shown[key]}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={locked || pending !== null}
                  aria-label={`Edit ${title.toLowerCase()}`}
                  onClick={() => {
                    if (open) close(open)
                    setJustSaved(null)
                    setOpen(key)
                  }}
                >
                  Edit
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    </SettingsCard>
  )
}
