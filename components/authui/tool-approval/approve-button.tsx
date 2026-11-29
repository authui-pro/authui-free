"use client"

import { ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { allowScopeOf, type ApprovalScope, type ToolRequest } from "./tool-request"

// Copyright (c) 2026 AuthUI · shared file 316bf037 · MIT License · https://authui.pro/license

/**
 * Approve with a menu beside it: “Approve once” and “Always allow `tool`” (or “Allow for this
 * run” for delete_* tools). Each calls `onApprove` with its scope.
 */
export function ApproveButton({
  request,
  onApprove,
  disabled,
  open,
  onOpenChange,
}: {
  request: ToolRequest
  onApprove: (scope: ApprovalScope) => void
  disabled?: boolean
  /** Whether the menu is open (controlled); leave out to let it keep its own state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const scope = allowScopeOf(request)
  return (
    <ButtonGroup>
      <Button type="button" size="sm" disabled={disabled} onClick={() => onApprove("once")}>
        {request.approveLabel ?? "Approve"}
      </Button>
      <DropdownMenu open={open} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="icon-sm"
            className="border-l-primary-foreground/25 border-l"
            aria-label="More approve options"
            disabled={disabled}
          >
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-56">
          <DropdownMenuItem onSelect={() => onApprove("once")}>Approve once</DropdownMenuItem>
          {scope === "run" ? (
            <DropdownMenuItem onSelect={() => onApprove("run")}>
              Allow for this run
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => onApprove("always")}>
              <span>
                Always allow <code className="font-mono">{request.tool}</code>
              </span>
              {request.allowHint && (
                <span className="text-muted-foreground ml-auto pl-3 text-xs">
                  {request.allowHint}
                </span>
              )}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
