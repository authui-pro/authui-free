"use client"

import { useId, useState } from "react"

import { ArrowRightIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { cn } from "@/lib/utils"

import { WorkspaceFlagIsoArt } from "../illustrations/workspace-flag-iso-art"
import { WorkspaceRemovedFragmentsArt } from "../illustrations/workspace-removed-fragments-art"

// Copyright (c) 2026 AuthUI · workspace-chooser 1.0.0 · MIT License · https://authui.pro/license

/** A workspace (team, organization) the person belongs to. */
export interface Workspace {
  id: string
  name: string
  /** A logo URL; initials without it. */
  logo?: string
  /** "Personal", "Team"… shown before the member count. */
  kind?: string
  members?: number
}

export interface WorkspaceChooserProps {
  /** For "Welcome back, …". */
  userName?: string
  workspaces: readonly Workspace[]
  /** The workspace that opens after sign-in now (picked first). */
  defaultId?: string
  /**
   * Opens a workspace; with `remember`, also makes it the one that opens after sign-in. Throw to
   * stay (the message shows).
   */
  onContinue: (workspaceId: string, remember: boolean) => Promise<void> | void
  /** The saved default that was deleted or can no longer be opened. */
  missing?: { id: string; name: string }
  /** Makes another workspace the default. Throw to show the message. */
  onMakeDefault: (workspaceId: string) => Promise<void> | void
  /** Keeps no default: sign-in lands on the dashboard. */
  onKeepDashboard: () => Promise<void> | void
}

const TILES = [
  "bg-indigo-500 text-white",
  "bg-sky-500 text-white",
  "bg-emerald-500 text-emerald-950",
  "bg-amber-500 text-amber-950",
  "bg-pink-500 text-white",
]

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** A stable colour per workspace for its initials. */
function tileOf(id: string) {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return TILES[hash % TILES.length] ?? TILES[0]
}

function WorkspaceList({
  id,
  workspaces,
  value,
  onValueChange,
  label,
}: {
  id: string
  workspaces: readonly Workspace[]
  value: string
  onValueChange: (value: string) => void
  label: string
}) {
  return (
    <RadioGroup
      value={value}
      onValueChange={onValueChange}
      aria-label={label}
      className="grid gap-2"
    >
      {workspaces.map((workspace) => {
        const control = `${id}-${workspace.id}`
        const detail = [
          workspace.kind,
          workspace.members !== undefined &&
            `${String(workspace.members)} ${workspace.members === 1 ? "member" : "members"}`,
        ]
          .filter(Boolean)
          .join(" · ")
        return (
          <label
            key={workspace.id}
            htmlFor={control}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors",
              value === workspace.id && "border-foreground ring-foreground ring-1",
            )}
          >
            <Avatar className="size-8 rounded-lg after:rounded-lg">
              {workspace.logo && <AvatarImage src={workspace.logo} alt="" />}
              <AvatarFallback
                className={cn("rounded-lg text-xs font-semibold", tileOf(workspace.id))}
              >
                {initials(workspace.name)}
              </AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1">
              <span className="truncate text-sm font-medium">{workspace.name}</span>
              {detail && <span className="text-muted-foreground text-[13px]">{detail}</span>}
            </span>
            <RadioGroupItem value={workspace.id} id={control} />
          </label>
        )
      })}
    </RadioGroup>
  )
}

/**
 * The screen after sign-in that picks a workspace
 * and can remember it as the one to open every time
 * ; when the remembered one is gone, says so and offers another default or the dashboard
 * . With better-auth's organization plugin, for example: `organization.list()` for the list,
 * `organization.setActive()` to open one, the default in a user field of your own.
 */
export function WorkspaceChooser(props: WorkspaceChooserProps) {
  const id = useId()
  const first = props.workspaces.find((w) => w.id === props.defaultId) ?? props.workspaces[0]
  const [value, setValue] = useState(first?.id ?? "")
  const [remember, setRemember] = useState(true)
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const picked = props.workspaces.find((w) => w.id === value)
  const keep = remember
  async function run(key: string, action: () => Promise<void> | void, after?: () => void) {
    setPending(key)
    setError(null)
    try {
      await action()
      after?.()
    } catch (caught) {
      setError((caught instanceof Error && caught.message) || "That didn't work. Try again.")
    } finally {
      setPending(null)
    }
  }

  const errorLine = error && (
    <p role="alert" className="text-destructive text-sm">
      {error}
    </p>
  )

  if (props.missing && !dismissed)
    return (
      <section
        aria-labelledby={`${id}-title`}
        className="bg-card text-card-foreground w-full max-w-[30rem] rounded-xl border shadow-sm"
      >
        <div className="grid gap-5 p-6">
          <WorkspaceRemovedFragmentsArt className="mx-auto" />
          <header className="grid gap-1.5 text-center">
            <h2 id={`${id}-title`} className="text-base font-semibold">
              Your default workspace is gone
            </h2>
            <p className="text-muted-foreground text-sm">
              You no longer have access to{" "}
              <span className="text-foreground font-medium">{props.missing.name}</span>, so
              you&apos;ll land on the dashboard. Pick a new default?
            </p>
          </header>
          {props.workspaces.length > 0 && (
            <WorkspaceList
              id={id}
              workspaces={props.workspaces}
              value={value}
              onValueChange={setValue}
              label="New default workspace"
            />
          )}
          {errorLine}
        </div>
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t px-6 py-3.5">
          <Button
            type="button"
            variant="ghost"
            disabled={pending !== null}
            onClick={() => void run("keep", props.onKeepDashboard, () => setDismissed(true))}
            className="mr-auto"
          >
            {pending === "keep" ? "Saving…" : "Keep dashboard"}
          </Button>
          <Button
            type="button"
            disabled={pending !== null || !picked}
            onClick={() =>
              void run(
                "default",
                () => props.onMakeDefault(value),
                () => setDismissed(true),
              )
            }
          >
            {pending === "default" ? "Saving…" : "Make default"}
          </Button>
        </footer>
      </section>
    )

  const shown = props.workspaces

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground grid w-full max-w-[26.5rem] gap-5 rounded-xl border p-6 shadow-sm"
    >
      <WorkspaceFlagIsoArt className="mx-auto" />
      <header className="grid gap-1.5 text-center">
        <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
          {props.userName ? `Welcome back, ${props.userName}` : "Welcome back"}
        </h2>
        <p className="text-muted-foreground text-sm">
          {props.workspaces.length > 0
            ? "Choose a workspace to open."
            : "You're not in a workspace yet."}
        </p>
      </header>
      {shown.length > 0 && (
        <WorkspaceList
          id={id}
          workspaces={shown}
          value={value}
          onValueChange={setValue}
          label="Workspace"
        />
      )}
      {picked && (
        <div className="flex items-start gap-2.5">
          <Checkbox
            id={`${id}-remember`}
            checked={remember}
            onCheckedChange={(on) => setRemember(on === true)}
            className="mt-0.5"
          />
          <label htmlFor={`${id}-remember`} className="grid gap-0.5 text-sm">
            <span>Open {picked.name} every time</span>
            <span className="text-muted-foreground text-[13px]">
              Change it later in Settings → Preferences
            </span>
          </label>
        </div>
      )}
      {errorLine}
      {picked && (
        <Button
          type="button"
          disabled={pending !== null}
          onClick={() => void run("continue", () => props.onContinue(picked.id, keep))}
        >
          {pending === "continue" ? "Opening…" : `Continue to ${picked.name}`}
          <ArrowRightIcon />
        </Button>
      )}
    </section>
  )
}
