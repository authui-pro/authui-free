"use client"

import { EllipsisIcon, PencilIcon, SendIcon, KeyRoundIcon, PowerIcon, CirclePauseIcon, Trash2Icon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import type { WebhookEndpoint } from "../api-kit/types"

// Copyright (c) 2026 AuthUI · shared file ece5d428 · MIT License · https://authui.pro/license

/** The actions an endpoint's menu can offer. `disable` is "Enable…" on a disabled endpoint. */
export type EndpointMenuAction = "edit" | "test" | "secret" | "disable" | "delete"

/**
 * The ⋯ menu of one endpoint: Edit, Send test event, Signing secret, then Disable… (Enable… when
 * it is off) and Delete…. Only the `actions` given show, and only those with a handler.
 */
export function EndpointMenu({
  endpoint,
  actions,
  onEdit,
  onSendTest,
  onSigningSecret,
  onDisable,
  onEnable,
  onDelete,
}: {
  endpoint: WebhookEndpoint
  actions: readonly EndpointMenuAction[]
  onEdit?: () => void
  onSendTest?: () => void
  onSigningSecret?: () => void
  /** Opens the Disable dialog. */
  onDisable?: () => void
  /** Opens the Enable dialog (or enables). */
  onEnable?: () => void
  /** Opens the Delete dialog. */
  onDelete?: () => void
}) {
  const has = (action: EndpointMenuAction) => actions.includes(action)
  const off = endpoint.status === "disabled"
  const toggle = off ? onEnable : onDisable
  const first = [
    has("edit") && onEdit,
    has("test") && onSendTest,
    has("secret") && onSigningSecret,
  ].some(Boolean)
  const second = [has("disable") && toggle, has("delete") && onDelete].some(Boolean)
  if (!first && !second) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${endpoint.url}`}
        className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 aria-expanded:bg-accent aria-expanded:text-accent-foreground grid size-8 flex-none place-items-center rounded-md outline-none focus-visible:ring-3 [&_svg]:size-4"
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {first && (
          <DropdownMenuGroup>
            {has("edit") && onEdit && (
              <DropdownMenuItem onClick={onEdit}>
                <PencilIcon />
                Edit
              </DropdownMenuItem>
            )}
            {has("test") && onSendTest && (
              <DropdownMenuItem disabled={off} onClick={onSendTest}>
                <SendIcon />
                Send test event
              </DropdownMenuItem>
            )}
            {has("secret") && onSigningSecret && (
              <DropdownMenuItem onClick={onSigningSecret}>
                <KeyRoundIcon />
                Signing secret
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        )}
        {first && second && <DropdownMenuSeparator />}
        {second && (
          <DropdownMenuGroup>
            {has("disable") && toggle && (
              <DropdownMenuItem onClick={toggle}>
                {off ? (
                  <PowerIcon />
                ) : (
                  <CirclePauseIcon />
                )}
                {off ? "Enable…" : "Disable…"}
              </DropdownMenuItem>
            )}
            {has("delete") && onDelete && (
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2Icon />
                Delete…
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
