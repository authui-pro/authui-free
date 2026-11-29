"use client"

import type { ComponentProps } from "react"
import { toast } from "sonner"

import { Toaster } from "@/components/ui/sonner"

// Copyright (c) 2026 AuthUI · shared file 02728ddc · MIT License · https://authui.pro/license

/**
 * shadcn/ui's sonner `Toaster`, for the data-controls toasts: mount it once in your layout (or
 * your own `<Toaster />` if you already have one; one per app).
 */
export function DataControlsToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/**
 * A data-controls toast ("Export started", "Download started"…). The blocks show them after an
 * action worked; call it yourself to show the same toast elsewhere.
 */
export function showDataToast(
  title: string,
  { description, duration }: { description?: string; duration?: number } = {},
) {
  return toast.success(title, {
    ...(description !== undefined && { description }),
    ...(duration !== undefined && { duration }),
  })
}
