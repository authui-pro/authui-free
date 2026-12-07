"use client"

import { useState } from "react"

import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { MemberAvatar } from "../teams-kit/member-avatar"
import { splitAddresses, type CheckedAddress } from "./invite-members-data"

// Copyright (c) 2026 AuthUI · shared file 227577e5 · MIT License · https://authui.pro/license

const TONE = {
  new: "bg-muted text-foreground",
  member:
    "bg-amber-50 text-amber-900 ring-1 ring-amber-600/20 ring-inset dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/25",
  invited:
    "bg-amber-50 text-amber-900 ring-1 ring-amber-600/20 ring-inset dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/25",
  duplicate:
    "bg-red-50 text-red-800 ring-1 ring-red-600/20 ring-inset dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/25",
  invalid:
    "bg-red-50 text-red-800 ring-1 ring-red-600/20 ring-inset dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/25",
} as const

const FLAG = {
  new: "",
  member: "member",
  invited: "invited",
  duplicate: "duplicate",
  invalid: "not an email",
} as const

/**
 * The email field: every address is a chip (avatar when the account is known), flagged
 * "· member", "· invited" (with Resend when `onResend` is given), "· duplicate" or "· not an
 * email". Enter, comma, space, Tab or leaving the field adds what's typed; a pasted list is
 * split; Backspace in an empty field removes the last chip.
 */
export function EmailChips({
  id,
  addresses,
  onAdd,
  onRemove,
  onResend,
  resending,
  placeholder = "Add email…",
  disabled = false,
  describedBy,
  className,
}: {
  id: string
  addresses: readonly CheckedAddress[]
  onAdd: (emails: string[]) => void
  onRemove: (index: number) => void
  /** Resend in an "invited" chip. */
  onResend?: (email: string) => void
  /** The address whose Resend is running. */
  resending?: string | null
  placeholder?: string
  disabled?: boolean
  describedBy?: string
  className?: string
}) {
  const [text, setText] = useState("")

  function commit(value = text) {
    const emails = splitAddresses(value)
    if (emails.length) onAdd(emails)
    setText("")
  }

  return (
    <div
      className={cn(
        "border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 flex min-h-9 w-full min-w-0 flex-wrap items-center gap-1.5 rounded-md border bg-transparent px-1.5 py-1.5 text-sm shadow-xs focus-within:ring-3",
        disabled && "opacity-50",
        className,
      )}
    >
      {addresses.map((address, index) => {
        const flag = FLAG[address.status]
        return (
          <span
            key={`${address.email}-${String(index)}`}
            className={cn(
              "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md pr-0.5 pl-1.5 text-[13px]",
              TONE[address.status],
            )}
          >
            {address.person && (
              <MemberAvatar person={address.person} size="xs" className="-ml-0.5 size-4" />
            )}
            <span className={cn("truncate", address.status === "duplicate" && "line-through")}>
              {address.email}
            </span>
            {flag && <span className="flex-none opacity-80">· {flag}</span>}
            {address.status === "invited" && onResend && (
              <button
                type="button"
                disabled={disabled || resending === address.email}
                onClick={() => onResend(address.email)}
                className="flex-none font-medium underline underline-offset-2 disabled:opacity-50"
              >
                {resending === address.email ? "Resending…" : "Resend"}
              </button>
            )}
            <button
              type="button"
              aria-label={`Remove ${address.email}`}
              disabled={disabled}
              onClick={() => onRemove(index)}
              className="grid size-5 flex-none place-items-center rounded-sm opacity-70 hover:opacity-100 [&_svg]:size-3"
            >
              <XIcon />
            </button>
          </span>
        )
      })}
      <input
        id={id}
        type="email"
        multiple
        value={text}
        disabled={disabled}
        aria-describedby={describedBy}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (["Enter", ",", " ", ";", "Tab"].includes(event.key) && text.trim()) {
            event.preventDefault()
            commit()
          } else if (event.key === "Backspace" && !text && addresses.length) {
            onRemove(addresses.length - 1)
          }
        }}
        onPaste={(event) => {
          const pasted = event.clipboardData.getData("text")
          if (!/[\s,;]/.test(pasted.trim())) return
          event.preventDefault()
          commit(`${text} ${pasted}`)
        }}
        onBlur={() => commit()}
        className="placeholder:text-muted-foreground h-6 min-w-32 flex-1 bg-transparent px-1.5 outline-none"
      />
    </div>
  )
}
