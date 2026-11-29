"use client"

import { useId, useState } from "react"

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
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · email-subscriptions 1.0.0 · MIT License · https://authui.pro/license

/** One mailing list someone can subscribe to. */
export interface EmailList {
  id: string
  label: string
  description: string
  /** How often it sends ("Monthly", "Weekly", "As it ships"). */
  frequency?: string
}

export interface EmailSubscriptionsProps {
  /** The address the lists go to. */
  email: string
  lists: readonly EmailList[]
  /** Ids of the lists the address is subscribed to now. */
  value: readonly string[]
  /** Still loading `value`: skeleton rows. */
  loading?: boolean
  /** Saves one list as it is switched. Throw to undo the switch (the message shows). */
  onChange: (listId: string, subscribed: boolean) => Promise<void> | void
  /** Unsubscribes from every list. */
  onUnsubscribeAll: () => Promise<void> | void
  /** What the pinned account emails row says. */
  accountEmailsNote?: string
}

const message = (caught: unknown) =>
  (caught instanceof Error && caught.message) || "Couldn't save. Try again."

/**
 * Email subscriptions in the app's settings: a control per mailing list
 * , account emails pinned as always on
 * , unsubscribe from all
 * . Your backend (or your email provider's contact lists) stores the choices.
 */
export function EmailSubscriptions(props: EmailSubscriptionsProps) {
  const id = useId()
  // Saved here since the props came (the app refetches later).
  const [saved, setSaved] = useState<readonly string[] | null>(null)
  const value = saved ?? props.value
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
    const before = value
    setSaved(next)
    setStatus({ kind: "saving" })
    try {
      await props.onChange(listId, on)
      setStatus({ kind: "saved" })
    } catch (caught) {
      setSaved(before)
      setStatus({ kind: "error", text: message(caught) })
    }
  }

  async function unsubscribeAll() {
    setStatus({ kind: "saving" })
    try {
      await props.onUnsubscribeAll()
      setSaved([])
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
                  <Checkbox
                    id={control}
                    checked={on}
                    disabled={busy}
                    onCheckedChange={(checked) => void set(list.id, checked === true)}
                    className="mt-0.5 self-start"
                  />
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
                </li>
              )
            })}
            <li className="flex items-center gap-3 py-3.5">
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
