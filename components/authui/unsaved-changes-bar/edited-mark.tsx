import { formatValue } from "./unsaved-draft"

// Copyright (c) 2026 AuthUI · shared file b0b21fa2 · MIT License · https://authui.pro/license

/** The amber of edits: a dot, a field's border. */
export const EDITED_DOT = "inline-block size-1.5 flex-none rounded-full bg-amber-500"
/** Add to an edited field's input (an amber border, kept on focus). */
export const EDITED_FIELD = "border-amber-500/60 dark:border-amber-500/50"

/** The dot after an edited field's label. */
export function EditedDot({ label = "Changed" }: { label?: string }) {
  return <span role="img" aria-label={label} className={EDITED_DOT} />
}

/** "Was …" under an edited field: the saved value, struck through. */
export function WasLine({ value }: { value: unknown }) {
  return (
    <span className="text-muted-foreground text-sm">
      Was <s>{formatValue(value)}</s>
    </span>
  )
}
