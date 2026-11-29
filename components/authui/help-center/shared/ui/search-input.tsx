import type { ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

import { SearchGlyph } from "./icons"

// Copyright (c) 2026 AuthUI · shared file 5f5b298e · MIT License · https://authui.pro/license

/**
 * A search input with its icon and label, and the ⌘K hint when `shortcut` is set. Put it in a
 * `relative` form or `role="search"` box.
 */
export function SearchInput({
  id,
  label,
  shortcut,
  className,
  ...props
}: ComponentProps<"input"> & { id: string; label: string; shortcut?: boolean }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Input
        id={id}
        type="search"
        placeholder={label}
        className={cn("bg-background h-10 pl-9 sm:h-9", shortcut && "pr-12", className)}
        {...props}
      />
      {/* After the field: an input that is positioned itself would otherwise cover it. */}
      <SearchGlyph className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      {shortcut && (
        <Kbd
          aria-hidden="true"
          className="text-foreground/70 absolute top-1/2 right-2 hidden -translate-y-1/2 sm:inline-flex"
        >
          ⌘K
        </Kbd>
      )}
    </>
  )
}
