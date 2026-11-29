"use client"

import { useId, useState, type ReactNode } from "react"

import { MailIcon, LockIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · email-subscriptions 1.0.0 · MIT License · https://authui.pro/license

/** One mailing list someone can subscribe to. */
export interface EmailList {
  id: string
  label: string
  description: string
  /** How often it sends ("Monthly", "Weekly", "As it ships"). */
  frequency?: string
  /** Its icon (default: an envelope). */
  icon?: ReactNode
}

export interface EmailSubscriptionsProps {
  /** The address the lists go to. */
  email: string
  lists: readonly EmailList[]
  /** Ids of the lists the address is subscribed to now. */
  value: readonly string[]
  /** Still loading `value`: skeleton rows. */
  loading?: boolean
  /** Saves the subscribed list ids. Throw to keep the changes unsaved (the message shows). */
  onSave: (subscribedIds: readonly string[]) => Promise<void> | void
  /** Unsubscribes from every list. */
  onUnsubscribeAll: () => Promise<void> | void
  /** What the pinned account emails row says. */
  accountEmailsNote?: string
}

const message = (caught: unknown) =>
  (caught instanceof Error && caught.message) || "Couldn't save. Try again."

const MAIL_ICON = (
  <MailIcon className="size-4" />
)

/**
 * Email subscriptions in the app's settings: a control per mailing list
 * , account emails pinned as always on
 * , unsubscribe from all
 * . Your backend (or your email provider's contact lists) stores the choices.
 */
export function EmailSubscriptions(props: EmailSubscriptionsProps) {
  const id = useId()
  const [draft, setDraft] = useState<readonly string[] | null>(null)
  // Saved here since the props came (the app refetches later).
  const [saved, setSaved] = useState<readonly string[] | null>(null)
  const value = draft ?? saved ?? props.value
  const dirty = draft !== null
  const [status, setStatus] = useState<{
    kind: "saving" | "saved" | "error"
    text?: string
  } | null>(null)
  const [asking, setAsking] = useState(false)
  const allOff = props.lists.every((list) => !value.includes(list.id))

  async function set(listId: string, on: boolean) {
    const next = props.lists
      .map((list) => list.id)
      .filter((other) => (other === listId ? on : value.includes(other)))
    setDraft(next)
    setStatus(null)
  }

  async function save() {
    setStatus({ kind: "saving" })
    try {
      await props.onSave(value)
      setSaved(value)
      setDraft(null)
      setStatus({ kind: "saved" })
    } catch (caught) {
      setStatus({ kind: "error", text: message(caught) })
    }
  }

  async function unsubscribeAll() {
    setStatus({ kind: "saving" })
    try {
      await props.onUnsubscribeAll()
      setSaved([])
      setDraft(null)
      setStatus({ kind: "saved" })
      setAsking(false)
    } catch (caught) {
      setStatus({ kind: "error", text: message(caught) })
    }
  }

  const busy = status?.kind === "saving"
  const stillArrive = " Account emails still arrive."
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="bg-card text-card-foreground w-full max-w-xl rounded-xl border shadow-sm"
    >
      <header className="grid gap-1.5 px-6 pt-6">
        <h2 id={`${id}-title`} className="text-base leading-none font-semibold">
          Email subscriptions
        </h2>
        <p className="text-muted-foreground text-sm">
          Choose what we send to <span className="text-foreground font-medium">{props.email}</span>.
        </p>
      </header>
      <div className="px-6 pt-3 pb-4">
        {props.loading ? (
          <div aria-busy="true" aria-label="Loading subscriptions" className="grid gap-4 py-3">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-lg" />
                <div className="grid flex-1 gap-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3.5 w-56" />
                </div>
                <Skeleton className="h-5 w-9 rounded-full" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y">
            {props.lists.map((list) => {
              const on = value.includes(list.id)
              const control = `${id}-${list.id}`
              return (
                <li key={list.id} className="flex items-center gap-3 py-3.5">
                  <span
                    aria-hidden="true"
                    className="bg-muted text-foreground grid size-8 flex-none place-items-center rounded-lg"
                  >
                    {list.icon ?? MAIL_ICON}
                  </span>
                  <div className="grid min-w-0 flex-1 gap-0.5">
                    <label htmlFor={control} className="text-sm font-medium">
                      {list.label}
                    </label>
                    <span className="text-muted-foreground text-[13px]">{list.description}</span>
                  </div>
                  {list.frequency && (
                    <span className="text-muted-foreground hidden text-[13px] sm:block">
                      {list.frequency}
                    </span>
                  )}
                  <Switch
                    id={control}
                    checked={on}
                    disabled={busy}
                    onCheckedChange={(checked) => void set(list.id, checked)}
                  />
                </li>
              )
            })}
            <li className="flex items-center gap-3 py-3.5">
              <span
                aria-hidden="true"
                className="bg-muted text-foreground grid size-8 flex-none place-items-center rounded-lg"
              >
                <LockIcon className="size-4" />
              </span>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <p className="text-sm font-medium">Account emails</p>
                <p className="text-muted-foreground text-[13px]">
                  {props.accountEmailsNote ??
                    "Sign-in links, receipts and invitations. We need these to run your account."}
                </p>
              </div>
              <Badge variant="secondary" className="flex-none">
                Always on
              </Badge>
            </li>
          </ul>
        )}
        {allOff && !props.loading && (
          <p className="text-muted-foreground pt-1 text-[13px]">
            You only get account emails.
          </p>
        )}
      </div>
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t px-6 py-3.5">
        <Button
          type="button"
          variant="ghost"
          disabled={allOff || busy || props.loading}
          onClick={() => setAsking(true)}
          className="text-destructive hover:text-destructive mr-auto px-2"
        >
          Unsubscribe from all
        </Button>
        {status && (
          <p
            role={status.kind === "error" ? "alert" : "status"}
            className={cn(
              "text-sm",
              status.kind === "error" && "text-destructive",
              status.kind === "saved" && "text-emerald-600 dark:text-emerald-400",
              status.kind === "saving" && "text-muted-foreground",
            )}
          >
            {status.kind === "saving" ? "Saving…" : status.kind === "saved" ? "Saved" : status.text}
          </p>
        )}
        {dirty && !status && <p className="text-muted-foreground text-sm">Unsaved changes</p>}
        <Button
          type="button"
          variant="outline"
          disabled={!dirty || busy}
          onClick={() => {
            setDraft(null)
            setStatus(null)
          }}
        >
          Cancel
        </Button>
        <Button type="button" disabled={!dirty || busy} onClick={() => void save()}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </footer>
      <AlertDialog open={asking} onOpenChange={(open) => !busy && setAsking(open)}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Unsubscribe from all?</AlertDialogTitle>
            <AlertDialogDescription>
              We&apos;ll stop sending{" "}
              {props.lists
                .filter((list) => value.includes(list.id))
                .map((list) => list.label)
                .join(", ")}{" "}
              to {props.email}.{stillArrive}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {status?.kind === "error" && (
            <p role="alert" className="text-destructive text-sm">
              {status.text}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={busy}
              onClick={() => void unsubscribeAll()}
            >
              {busy ? "Unsubscribing…" : "Unsubscribe"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
