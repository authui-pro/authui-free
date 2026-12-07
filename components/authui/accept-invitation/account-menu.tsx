"use client"

import { useState, type ReactNode } from "react"

import { CheckIcon, PlusIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { MemberAvatar } from "../teams-kit/member-avatar"
import { sameEmail, type SignedInAccount } from "./accept-invitation-data"

// Copyright (c) 2026 AuthUI · shared file 0480c990 · MIT License · https://authui.pro/license

/**
 * "Signed in accounts": a popover listing the accounts on this device (the current one checked)
 * and Add account. Picking another calls `onSwitch` with its email; `children` is the trigger's
 * content (an avatar, "Switch account"), `triggerClassName` its look.
 */
export function AccountMenu({
  current,
  accounts,
  onSwitch,
  onAdd,
  label,
  triggerClassName,
  align = "end",
  children,
}: {
  current: SignedInAccount
  /** Every signed-in account (the current one is added when missing). */
  accounts?: readonly SignedInAccount[]
  onSwitch?: (email: string) => void
  onAdd?: () => void
  /** The trigger's accessible name: "Accounts". */
  label?: string
  triggerClassName?: string
  align?: "start" | "center" | "end"
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const list = [
    current,
    ...(accounts ?? []).filter((account) => !sameEmail(account.email, current.email)),
  ]
  const item =
    "hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none"

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger aria-label={label} className={triggerClassName}>
        {children}
      </PopoverTrigger>
      <PopoverContent align={align} className="w-64 gap-0 p-1">
        <p className="text-muted-foreground m-0 px-2 py-1.5 text-xs font-medium">
          Signed in accounts
        </p>
        <ul className="m-0 grid list-none gap-0.5 p-0">
          {list.map((account) => {
            const selected = sameEmail(account.email, current.email)
            return (
              <li key={account.email}>
                <button
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  className={cn(item, selected && "font-medium")}
                  onClick={() => {
                    setOpen(false)
                    if (!selected) onSwitch?.(account.email)
                  }}
                >
                  <MemberAvatar
                    person={{ name: account.name ?? account.email, avatarUrl: account.avatarUrl }}
                    size="xs"
                  />
                  <span className="min-w-0 flex-1 truncate">{account.email}</span>
                  {selected && (
                    <CheckIcon className="size-4 flex-none" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
        {onAdd && (
          <>
            <div role="separator" className="bg-border -mx-1 my-1 h-px" />
            <button
              type="button"
              className={item}
              onClick={() => {
                setOpen(false)
                onAdd()
              }}
            >
              <PlusIcon className="text-muted-foreground size-4" />
              Add account
            </button>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
