"use client"

import { useId, useState } from "react"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"

import { cn } from "@/lib/utils"

import { ProfileHiddenGlassArt } from "../illustrations/profile-hidden-glass-art"
import { errorMessage } from "../data-kit/data-error"
import { CardFooter, FormError, SaveStatus, SettingsCard } from "../data-kit/settings-card"
import { IconTile } from "../data-kit/settings-card"
import { VISIBILITY, VisibilityIcon, type ProfileVisibility } from "./privacy-levels"

// Copyright (c) 2026 AuthUI · privacy-controls 1.0.0 · MIT License · https://authui.pro/license

export type { ProfileVisibility } from "./privacy-levels"

/** The privacy settings as saved. */
export interface PrivacyValue {
  visibility: ProfileVisibility
  findableByEmail: boolean
}

export interface PrivacyControlsProps {
  /** The settings as saved (read once; give the block a new `key` to start over). */
  value: PrivacyValue
  /** Levels that can't be chosen, with the reason ("Your workspace doesn't allow public profiles"). */
  disabledLevels?: Partial<Record<ProfileVisibility, string>>
  texts?: { title?: string; description?: string }
  /**
   * Saves a change (each one, as it is made). Throw to show an error: the change is undone.
   */
  onSave: (value: PrivacyValue) => Promise<void> | void
}

const LEVELS: readonly ProfileVisibility[] = [
  "public",
  "members",
  "private",
]

const CHOICES = "grid w-full gap-3 sm:grid-cols-3"

const same = (a: PrivacyValue, b: PrivacyValue) =>
  a.visibility === b.visibility && a.findableByEmail === b.findableByEmail

/**
 * Who can see the profile
 * and whether people can find it by email
 * . Every change is saved at once; a failed save is undone.
 */
export function PrivacyControls(props: PrivacyControlsProps) {
  const id = useId()
  const [saved, setSaved] = useState(props.value)
  const [draft, setDraft] = useState(props.value)
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle")
  const [error, setError] = useState<string | null>(null)
  const dirty = !same(draft, saved)

  async function save(next: PrivacyValue) {
    setState("saving")
    setError(null)
    try {
      await props.onSave(next)
      setSaved(next)
      setState("saved")
    } catch (caught) {
      setDraft(saved)
      setError(errorMessage(caught))
      setState("idle")
    }
  }

  function change(next: PrivacyValue) {
    setDraft(next)
    void save(next)
  }

  const saving = state === "saving"
  const choice = (
    <RadioGroup
      aria-labelledby={`${id}-title`}
      value={draft.visibility}
      onValueChange={(level) => {
        const next = LEVELS.find((candidate) => candidate === level)
        if (next) change({ ...draft, visibility: next })
      }}
      className={CHOICES}
    >
      {LEVELS.map((level) => {
        const reason = props.disabledLevels?.[level]
        const field = `${id}-${level}`
        return (
          <Label
            key={level}
            htmlFor={field}
            className={cn(
              "relative grid content-start gap-2 rounded-lg border p-4 text-left font-normal",
              draft.visibility === level && "border-primary ring-primary/20 ring-2",
              reason && "opacity-60",
            )}
          >
            <RadioGroupItem
              id={field}
              value={level}
              disabled={reason !== undefined || saving}
              className="absolute top-4 right-4"
            />
            <IconTile small>
              <VisibilityIcon level={level} />
            </IconTile>
            <span className="grid gap-0.5">
              <span className="font-medium">{VISIBILITY[level].label}</span>
              <span className="text-muted-foreground text-xs">
                {reason ?? VISIBILITY[level].description}
              </span>
            </span>
          </Label>
        )
      })}
    </RadioGroup>
  )

  const findable = (
    <div className="flex items-center justify-between gap-4 border-t pt-4">
      <Label htmlFor={`${id}-findable`} className="grid gap-0.5 font-normal">
        <span className="font-medium">Findable by email</span>
        <span className="text-muted-foreground">
          Let people who know your email find and invite you.
        </span>
      </Label>
      <Switch
        id={`${id}-findable`}
        checked={draft.findableByEmail}
        disabled={saving}
        onCheckedChange={(checked) => change({ ...draft, findableByEmail: checked })}
      />
    </div>
  )

  return (
    <SettingsCard labelledBy={`${id}-title`}>
      <div className="grid justify-items-center gap-5 p-6 text-center">
        <ProfileHiddenGlassArt level={draft.visibility} className="max-w-full" />
        <div className="grid gap-1.5">
          <h2 id={`${id}-title`} className="text-lg font-semibold">
            {props.texts?.title ?? "Who can see your profile"}
          </h2>
          <p className="text-muted-foreground text-sm">
            {props.texts?.description ?? "Your name always shows next to your own comments."}
          </p>
        </div>
        {choice}
        <div className="w-full text-left">{findable}</div>
        {error && <FormError className="w-full text-left">{error}</FormError>}
      </div>
      <CardFooter
        status={
          <SaveStatus
            state={saving ? "saving" : dirty ? "dirty" : state === "saved" ? "saved" : "idle"}
          />
        }
      >
      </CardFooter>
    </SettingsCard>
  )
}
