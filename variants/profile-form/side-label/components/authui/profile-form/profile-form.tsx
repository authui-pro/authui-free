"use client"

import { useId, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { LinksSignpostInkArt } from "../illustrations/links-signpost-ink-art"
import { CardFooter, StatusDot } from "../profile-kit/settings-card"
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
  description: "This is how others see you across the app.",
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
   * Saves the changed fields (only those) when Save is pressed.
   * Throw `{ code: "invalid" | "rate_limited" | … }` (or `SettingsError`) to show why it failed.
   */
  onSave: (patch: Partial<Profile>) => Promise<void> | void
  /** Cancel was pressed (the form has gone back to the saved values already). */
  onCancel?: () => void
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

  const errors = Object.keys(problems).length
  const changed = (Object.keys(values) as Key[]).filter((key) => !same(values[key], saved[key]))
  const dirty = changed.length > 0
  const status = reason
    ? reason
    : pending === "all"
      ? "Saving…"
      : errors > 0
        ? `${String(errors)} field${errors === 1 ? " needs" : "s need"} attention`
        : dirty
          ? "Unsaved changes"
          : "No unsaved changes"
  const body = (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        if (!dirty || errors > 0 || busy) return
        void save(
          Object.fromEntries(changed.map((key) => [key, values[key]])) as Partial<Profile>,
          "all",
        )
      }}
    >
      <div className="grid gap-5 px-6 pb-6">
        {notice && <FormError>{notice}</FormError>}
        <div className="grid gap-5 sm:grid-cols-2 sm:items-start">
          {fields.name}
          {fields.displayName}
        </div>
        {fields.bio}
        {fields.links}
      </div>
      <CardFooter
        status={
          <>
            <StatusDot on={dirty || errors > 0} />
            {status}
          </>
        }
      >
        {dirty && (
          <Button
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={() => {
              setValues(saved)
              setNotice(null)
              props.onCancel?.()
            }}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={!dirty || errors > 0 || busy}
          title={errors > 0 ? "Fix the fields marked in red to save" : undefined}
        >
          {pending === "all" ? "Saving…" : "Save changes"}
        </Button>
      </CardFooter>
    </form>
  )

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="grid w-full max-w-4xl gap-6 text-sm md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]"
    >
      <div className="grid content-start gap-1.5">
        <h2 id={`${id}-title`} className="text-base leading-none font-semibold">
          {texts.title}
        </h2>
        <p className="text-muted-foreground text-sm">{texts.description}</p>
      </div>
      <div className="bg-card text-card-foreground overflow-hidden rounded-xl border pt-6 shadow-sm">
        {body}
      </div>
    </section>
  )
}
