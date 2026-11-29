"use client"

import { useEffect, useId, useState } from "react"

import { CheckIcon, CopyIcon, InfoIcon, LockIcon, ClockIcon, LoaderCircleIcon, TriangleAlertIcon, AtSignIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"

import { BrokenLinkInkArt } from "../illustrations/broken-link-ink-art"
import { CooldownCalendarIsoArt } from "../illustrations/cooldown-calendar-iso-art"
import { UsernameUpdatedGlassArt } from "../illustrations/username-updated-glass-art"
import { CardFooter, CardHeader, FormError, SettingsCard } from "../profile-kit/settings-card"
import { errorCode, errorMessage } from "../profile-kit/settings-error"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · username-change 1.0.0 · MIT License · https://authui.pro/license

export { SettingsError } from "../profile-kit/settings-error"

export interface UsernameChangeProps {
  /** The current username. */
  username: string
  /** The profile address before the name, e.g. "example.com/". */
  profileBase?: string
  /** Rules (defaults 3, 30 and letters, numbers and dashes). */
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  /** Days between changes (default 30). */
  cooldownDays?: number
  /** When the username last changed, in seconds (unix): the cooldown counts from it. */
  changedAt?: number
  /** Where "Contact support" goes. */
  supportHref?: string
  /** Days until the old name is free for others (default 14). */
  releaseDays?: number
  /** The profile's link for "View profile" (no button without it). */
  profileHref?: (username: string) => string
  /** Done on the success screen. */
  onDone?: () => void
  /** Whether a name is free (called while typing, debounced). */
  checkAvailability: (username: string) => Promise<boolean>
  /**
   * Changes the username. Throw `{ code: "taken" | "invalid" | "cooldown" | "rate_limited" }`
   * (or `SettingsError`) to say why not.
   */
  onChange: (username: string) => Promise<void> | void
}

type Check = "idle" | "checking" | "available" | "taken"

const DAY = 24 * 60 * 60
const date = (seconds: number) =>
  new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(seconds * 1000)

/**
 * Change the username: the profile address before the field
 * , a live availability check
 * , a confirmation of what changes
 * , a lock for some days after each change
 * .
 */
export function UsernameChange(props: UsernameChangeProps) {
  const id = useId()
  const min = props.minLength ?? 3
  const max = props.maxLength ?? 30
  const pattern = props.pattern ?? /^[a-z0-9-]+$/i
  const base = props.profileBase ?? "example.com/"
  const releaseDays = props.releaseDays ?? 14
  const [current, setCurrent] = useState(props.username)
  const [value, setValue] = useState(props.username)
  /** The last answer about a name: from the availability check or from the server. */
  const [result, setResult] = useState<{ name: string; free: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [asking, setAsking] = useState(false)
  const [done, setDone] = useState<{ from: string; to: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const days = props.cooldownDays ?? 30
  const [changedAt, setChangedAt] = useState(props.changedAt)
  const [now] = useState(() => Math.floor(Date.now() / 1000))
  const until = changedAt === undefined ? 0 : changedAt + days * DAY
  const locked = until > now
  const daysPassed = changedAt === undefined ? days : Math.floor((now - changedAt) / DAY)

  const name = value.trim()
  const rule =
    name.length < min || name.length > max || !pattern.test(name)
      ? `Use ${String(min)}–${String(max)} characters: letters, numbers and dashes.`
      : null
  const changed = name.toLowerCase() !== current.toLowerCase()
  const known = result?.name === name ? result : null
  // Widened on purpose: which states occur depends on the setup.
  const check = (
    !changed || rule ? "idle" : known ? (known.free ? "available" : "taken") : "checking"
  ) as Check

  useEffect(() => {
    if (!changed || rule) return
    let stale = false
    const timer = setTimeout(() => {
      props
        .checkAvailability(name)
        .then((free) => !stale && setResult({ name, free }))
        // Unknown: let the server decide on save.
        .catch(() => !stale && setResult({ name, free: true }))
    }, 400)
    return () => {
      stale = true
      clearTimeout(timer)
    }
    // Only the name decides; the handler may be a new function each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, changed, rule])

  const fieldError =
    error ?? (value !== current && rule ? rule : check === "taken" ? `${name} is taken.` : null)
  const blocked = !changed || Boolean(rule) || check === "taken" || check === "checking" || pending

  async function change() {
    setPending(true)
    setNotice(null)
    setError(null)
    try {
      await props.onChange(name)
      const from = current
      setCurrent(name)
      setValue(name)
      setChangedAt(Math.floor(Date.now() / 1000))
      setDone({ from, to: name })
      setAsking(false)
    } catch (caught) {
      const code = errorCode(caught)
      if (code === "taken" || code === "invalid") {
        setError(
          code === "taken" ? `${name} was just taken. Try another one.` : errorMessage(caught),
        )
        if (code === "taken") setResult({ name, free: false })
      } else setNotice(errorMessage(caught))
      setAsking(false)
    } finally {
      setPending(false)
    }
  }

  if (done) {
    const link = `${base}${done.to}`
    return (
      <SettingsCard labelledBy={`${id}-title`} className="max-w-md">
        <div className="grid justify-items-center gap-5 p-6 text-center">
          <UsernameUpdatedGlassArt handle={`@${done.to}`} />
          <div className="grid gap-1.5">
            <h2 id={`${id}-title`} className="text-base leading-none font-semibold">
              Username updated
            </h2>
            <p role="status" className="text-muted-foreground text-sm">
              You are now <b className="text-foreground">@{done.to}</b>. Your old handle{" "}
              <b className="text-foreground">@{done.from}</b> becomes free for others in{" "}
              {releaseDays} days.
            </p>
          </div>
          <div className="grid w-full gap-2 text-left">
            <Label htmlFor={`${id}-link`}>Your new profile link</Label>
            <div className="flex gap-2">
              <Input id={`${id}-link`} readOnly value={link} className="font-mono" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={copied ? "Copied" : "Copy link"}
                onClick={() => {
                  void navigator.clipboard.writeText(link).then(() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  })
                }}
              >
                {copied ? (
                  <CheckIcon />
                ) : (
                  <CopyIcon />
                )}
              </Button>
            </div>
          </div>
          <p className="text-muted-foreground flex w-full gap-2 rounded-lg border px-3 py-2 text-left text-xs">
            <InfoIcon className="mt-px size-3.5 flex-none" />
            Old links don&apos;t redirect. Update them where you shared your profile.
          </p>
          <div className="grid w-full grid-cols-2 gap-2">
            {props.profileHref ? (
              <a
                href={props.profileHref(done.to)}
                className="border-border bg-background hover:bg-muted focus-visible:ring-ring/50 inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium outline-none focus-visible:ring-3"
              >
                View profile
              </a>
            ) : (
              <span />
            )}
            <Button type="button" onClick={() => (props.onDone ? props.onDone() : setDone(null))}>
              Done
            </Button>
          </div>
        </div>
      </SettingsCard>
    )
  }

  const prefixText = base
  const prefix = (
    <span className="text-muted-foreground bg-muted flex flex-none items-center rounded-l-lg border border-r-0 px-2.5 text-sm">
      {prefixText}
    </span>
  )

  if (locked)
    return (
      <SettingsCard labelledBy={`${id}-title`} className="max-w-xl">
        <CardHeader
          id={`${id}-title`}
          title="Username"
          description="Your unique handle."
          className="pb-4"
        />
        <div className="grid items-center gap-6 px-6 pb-6 sm:grid-cols-[auto_minmax(0,1fr)]">
          <CooldownCalendarIsoArt className="mx-auto" />
          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`${id}-name`}>Username</Label>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                <LockIcon className="size-3" />
                Locked
              </span>
            </div>
            <div className="flex">
              {prefix}
              <Input id={`${id}-name`} value={current} disabled className="rounded-l-none" />
            </div>
            <p className="text-sm">
              You changed your username on {date(changedAt ?? now)}. You can change it again on{" "}
              {date(until)}.
            </p>
            <div className="grid gap-1.5">
              <Progress value={Math.round((daysPassed / days) * 100)} aria-label="Days passed" />
              <div className="text-muted-foreground flex justify-between text-xs tabular-nums">
                <span>
                  {daysPassed} of {days} days
                </span>
                <span className="text-foreground font-medium">{days - daysPassed} days left</span>
              </div>
            </div>
          </div>
        </div>
        <CardFooter
          status={
            props.supportHref && (
              <>
                Need it sooner?{" "}
                <a
                  href={props.supportHref}
                  className="text-foreground underline underline-offset-4"
                >
                  Contact support
                </a>
              </>
            )
          }
        >
          <Button type="button" disabled>
            Change username
          </Button>
        </CardFooter>
      </SettingsCard>
    )

  const footerNote = (
    <>
      <ClockIcon className="size-4 flex-none" />
      You can change it once every {days} days.
    </>
  )
  return (
    <SettingsCard labelledBy={`${id}-title`} className="max-w-xl">
      <CardHeader
        id={`${id}-title`}
        title="Username"
        description="Your unique handle. It appears in your profile URL and in @mentions."
        className="pb-4"
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (blocked) return
          setAsking(true)
        }}
      >
        <div className="grid gap-3 px-6 pb-6">
          {notice && <FormError>{notice}</FormError>}
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={`${id}-name`}>Username</Label>
          </div>
          <div className="relative flex">
            {prefix}
            <Input
              id={`${id}-name`}
              value={value}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              disabled={pending}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={`${id}-status ${id}-rules`}
              className="rounded-l-none pr-9"
              onChange={(event) => {
                setValue(event.target.value.replace(/\s/g, ""))
                setError(null)
              }}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
              {check === "checking" ? (
                <LoaderCircleIcon className="text-muted-foreground size-4 animate-spin" />
              ) : check === "available" && !fieldError ? (
                <CheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
              ) : null}
            </span>
          </div>
          <p
            id={`${id}-status`}
            aria-live="polite"
            className={cn(
              "flex min-h-4 items-center gap-1.5 text-xs",
              fieldError ? "text-destructive" : "text-emerald-600 dark:text-emerald-400",
            )}
          >
            {fieldError ?? (check === "available" ? `${name} is available` : null)}
          </p>
          <p id={`${id}-rules`} className="text-muted-foreground text-xs">
            {min}–{max} characters. Letters, numbers and dashes.
          </p>
          {changed && !rule && (
            <div className="flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:text-amber-200">
              <TriangleAlertIcon className="mt-0.5 size-4 flex-none" />
              <p>
                Old links will break. {base}
                {current} stops working and does not redirect. Someone else can take @{current}{" "}
                after {releaseDays} days.
              </p>
            </div>
          )}
        </div>
        <CardFooter status={footerNote}>
          <Button type="submit" disabled={blocked}>
            {pending ? "Saving…" : "Change username"}
          </Button>
        </CardFooter>
      </form>
      <Dialog open={asking} onOpenChange={(open) => !pending && setAsking(open)}>
        <DialogContent className="sm:max-w-md" showCloseButton={false}>
          <BrokenLinkInkArt className="mx-auto" />
          <DialogHeader>
            <DialogTitle>Change your username to @{name}?</DialogTitle>
            <DialogDescription>Check what changes before you confirm.</DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 rounded-lg border px-3 py-2 text-sm">
            <dt className="text-muted-foreground">Before</dt>
            <dd className="text-muted-foreground truncate font-mono line-through">
              {base}
              {current}
            </dd>
            <dt className="text-muted-foreground">After</dt>
            <dd className="truncate font-mono">
              {base}
              {name}
            </dd>
          </dl>
          <ul className="grid gap-2 text-sm">
            <li className="flex gap-2">
              <TriangleAlertIcon className="mt-0.5 size-4 flex-none text-amber-600 dark:text-amber-400" />
              Links to {base}
              {current} stop working. Update them in your bio, email signature and other sites.
            </li>
            <li className="flex gap-2">
              <AtSignIcon className="text-muted-foreground mt-0.5 size-4 flex-none" />
              Old @mentions update to @{name} automatically.
            </li>
            <li className="flex gap-2">
              <ClockIcon className="text-muted-foreground mt-0.5 size-4 flex-none" />
              You can&apos;t change it again for {days} days.
            </li>
          </ul>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => setAsking(false)}
            >
              Cancel
            </Button>
            <Button type="button" disabled={pending} onClick={() => void change()}>
              {pending ? "Changing…" : "Change username"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SettingsCard>
  )
}
