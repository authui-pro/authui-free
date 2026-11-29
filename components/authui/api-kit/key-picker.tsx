"use client"

import { KeyRoundIcon, ChevronDownIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { cn } from "@/lib/utils"

import { ApiBadge, EnvBadge, KeyPrefix } from "./status-badge"
import type { Environment } from "./types"

// Copyright (c) 2026 AuthUI · shared file 1e504b36 · MIT License · https://authui.pro/license

/** What the picker shows of a key (an `ApiKey` fits). */
export interface PickerKey {
  id: string
  /** "Production server". */
  name: string
  /** "sk_live_". */
  prefix: string
  last4: string
  environment?: Environment
  /** Marked "Read-only". */
  readOnly?: boolean
}

/** A key's name and "sk_live_…a91f" chip, then (`environment`) its Test/Live badge and Read-only. */
function KeyLine({
  apiKey,
  icon,
  environment,
}: {
  apiKey: PickerKey
  icon: boolean
  environment: boolean
}) {
  return (
    <>
      {icon && (
        <KeyRoundIcon className="text-muted-foreground size-4 flex-none" />
      )}
      <span className="truncate">{apiKey.name}</span>
      <KeyPrefix prefix={apiKey.prefix} last4={apiKey.last4} />
      {environment && apiKey.environment && <EnvBadge environment={apiKey.environment} />}
      {apiKey.readOnly && <ApiBadge>Read-only</ApiBadge>}
    </>
  )
}

/**
 * A key menu: the chosen key's name and prefix chip (`icon`: a key icon before it, `environment`:
 * its Test/Live badge), a radio list of every key under `menuLabel`. `value` is the chosen key's
 * id; no match shows `placeholder`, no keys disables it. The trigger is a 36px field; size it with
 * `className` (e.g. `h-8 rounded-lg px-2.5` beside 32px fields).
 */
export function KeyPicker({
  keys,
  value,
  onValueChange,
  icon = false,
  environment = false,
  menuLabel = "API keys",
  placeholder = "No key",
  align = "start",
  id,
  className,
  "aria-label": ariaLabel = "API key",
}: {
  keys: readonly PickerKey[]
  value: string | null
  onValueChange: (keyId: string) => void
  icon?: boolean
  environment?: boolean
  /** The menu's heading: "API keys", "Sign with". */
  menuLabel?: string
  placeholder?: string
  align?: "start" | "end"
  id?: string
  className?: string
  "aria-label"?: string
}) {
  const chosen = keys.find((key) => key.id === value)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        id={id}
        aria-label={chosen ? `${ariaLabel}: ${chosen.name}` : ariaLabel}
        disabled={keys.length === 0}
        className={cn(
          "border-input dark:bg-input/30 hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-ring/50 inline-flex h-9 max-w-full min-w-0 items-center gap-2 rounded-md border bg-transparent px-3 text-left text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:opacity-50",
          className,
        )}
      >
        {chosen ? (
          <KeyLine apiKey={chosen} icon={icon} environment={environment} />
        ) : (
          <span className="text-muted-foreground truncate">{placeholder}</span>
        )}
        <ChevronDownIcon className="text-muted-foreground ml-auto size-4 flex-none" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-80 max-w-[calc(100vw-2rem)]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{menuLabel}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={chosen?.id ?? ""} onValueChange={onValueChange}>
            {keys.map((key) => (
              <DropdownMenuRadioItem key={key.id} value={key.id} className="gap-2">
                <KeyLine apiKey={key} icon={icon} environment={environment} />
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
