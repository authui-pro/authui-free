import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 3d80da72 · MIT License · https://authui.pro/license

/** A card surface. */
export const CARD = "bg-card text-card-foreground rounded-xl border"

/** The focus ring of every link and control. */
export const FOCUS = "focus-visible:ring-ring/50 outline-none focus-visible:ring-3"

/** A link inside text. */
export const TEXT_LINK = cn(FOCUS, "text-primary rounded-sm font-medium hover:underline")

/** A link or button inside a line of text, with a 40px target on a phone. */
export const INLINE_TARGET = "-mx-1 inline-flex min-h-6 items-center px-1 max-sm:min-h-10"

/** Text that reports success. */
export const SUCCESS_TEXT = "text-emerald-700 dark:text-emerald-400"

const BUTTON =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4"

const BUTTON_VARIANT = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline:
    "border-border bg-background hover:bg-muted shadow-xs dark:border-input dark:bg-input/30 dark:hover:bg-input/50 border",
  ghost: "hover:bg-muted",
}

const BUTTON_SIZE = {
  sm: "h-10 px-4 text-[13px] sm:h-8 sm:px-3",
  md: "h-10 px-4 text-sm sm:h-9",
}

/** The look of a button, for links that act as one (and buttons beside them). */
export function buttonClass(
  variant: keyof typeof BUTTON_VARIANT,
  size: keyof typeof BUTTON_SIZE = "sm",
): string {
  return cn(BUTTON, FOCUS, BUTTON_VARIANT[variant], BUTTON_SIZE[size])
}

/** Badge and notice colors by meaning. */
export const TONE = {
  primary: "bg-primary text-primary-foreground",
  neutral: "bg-muted text-foreground/70",
  success: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  warning: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  info: "bg-sky-500/15 text-sky-800 dark:text-sky-300",
}

/** A page that is one centered message: a picture, the `h1`, a few lines and the way on. */
export const NOTICE =
  "mx-auto grid w-full max-w-[520px] justify-items-center gap-3 pt-5 pb-7 text-center"

/** A file, a download or a linked guide as a chip. */
export const CHIP = cn(
  FOCUS,
  "bg-card inline-flex max-w-full items-center gap-2 justify-self-start rounded-lg border px-2.5 py-1.5 text-[13px] [&_svg]:size-4 [&_svg]:shrink-0",
)
