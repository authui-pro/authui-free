"use client"

import type { ComponentProps } from "react"
import { toast } from "sonner"

import { Toaster } from "@/components/ui/sonner"

// Copyright (c) 2026 AuthUI · shared file c1962067 · MIT License · https://authui.pro/license

/**
 * shadcn/ui's sonner `Toaster`, for the Teams toasts: mount it once in your layout (or keep your
 * own `<Toaster />` if you already have one; one per app).
 */
export function TeamsToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/**
 * A Teams toast ("You left Acme Labs", "Invitation sent"): a title, an optional line, an
 * optional `action` (Undo, View). `tone: "error"` for a failure. Returns the toast id.
 */
export function showTeamsToast({
  title,
  description,
  action,
  tone = "success",
  duration,
}: {
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  tone?: "success" | "error" | "info"
  duration?: number
}) {
  return toast[tone](title, {
    ...(description !== undefined && { description }),
    ...(duration !== undefined && { duration }),
    ...(action && { action: { label: action.label, onClick: action.onClick } }),
  })
}
