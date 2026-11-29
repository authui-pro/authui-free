import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file e7728fa4 · MIT License · https://authui.pro/license

/**
 * The parts the product illustrations are built from: raised sheets, avatars, pills and chips,
 * a timeline, code slots. Everything is on the theme's tokens (card, muted, primary, border,
 * destructive), so a drawing follows the project's theme in light and dark. "OK" green is the
 * only literal color: shadcn has no success token.
 */

/**
 * The card color laid over the page color: opaque even where a theme's card is see-through
 * (glass themes), so sheets stacked behind don't show through.
 */
export const SURFACE = "[background:linear-gradient(var(--card),var(--card)),var(--background)]"
/** A raised surface: the card color, a hairline ring and a soft drop shadow. */
export const RAISED =
  "[background:linear-gradient(var(--card),var(--card)),var(--background)] text-card-foreground ring-1 ring-foreground/10 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_16px_32px_-16px_rgb(0_0_0/0.22)] dark:shadow-[0_16px_32px_-16px_rgb(0_0_0/0.55)]"
/** A floating pill's lighter shadow. */
export const FLOAT =
  "[background:linear-gradient(var(--card),var(--card)),var(--background)] text-card-foreground ring-1 ring-foreground/10 shadow-[0_10px_24px_-14px_rgb(0_0_0/0.35)]"
/** Success green, text and soft fill. */
export const OK_TEXT = "text-emerald-600 dark:text-emerald-400"
export const OK_FILL = "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
export const OK_BG = "bg-emerald-500 dark:bg-emerald-400"
export const MONO = "font-mono tabular-nums"

/**
 * The root of every drawing: decorative (hidden from screen readers; the screen it sits on says
 * the same in words), sized by its content, 12px type.
 */
export function ArtRoot({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "text-foreground grid place-items-center text-xs leading-[1.3] select-none",
        className,
      )}
      {...props}
    />
  )
}

/** A raised sheet (the front card of a deck, a window, a list). */
export function Sheet({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl", RAISED, className)} {...props} />
}

/**
 * A deck: the front sheet with two lighter sheets peeking out above it, so it reads as the
 * newest of several (a stack of emails, a series of steps).
 */
export function Deck({
  className,
  children,
  layers = 2,
  ...props
}: ComponentProps<"div"> & { layers?: 1 | 2 }) {
  return (
    <div className={cn("relative w-60 pt-3.5", className)} {...props}>
      {layers === 2 && (
        <div className={cn("absolute inset-x-[12%] top-0 h-10 rounded-2xl opacity-60", RAISED)} />
      )}
      <div className={cn("absolute inset-x-[6%] top-[7px] h-10 rounded-2xl opacity-85", RAISED)} />
      <Sheet className="relative grid justify-items-start gap-1.5 px-4 pt-3.5 pb-4">
        {children}
      </Sheet>
    </div>
  )
}

/** A row of inline items. */
export function Row({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex min-w-0 items-center gap-2", className)} {...props} />
}

/** Secondary text. */
export function Muted({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("text-muted-foreground", className)} {...props} />
}

/** The product's mark: a dark rounded square with the logo glyph. */
export function Mark({ size = "sm", className }: { size?: "sm" | "lg"; className?: string }) {
  return (
    <span
      className={cn(
        "bg-foreground text-background grid flex-none place-items-center",
        size === "lg" ? "size-[30px] rounded-lg" : "size-5 rounded-[5px]",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={size === "lg" ? "size-[18px]" : "size-3"}
      >
        <path d="M7 17 12 7l5 10" />
      </svg>
    </span>
  )
}

type AvatarTone = "default" | "more" | "primary" | "ok" | "dashed" | "primary-dashed"

/**
 * A round avatar with initials. Sizes: xs 20px (inside a row), sm 32px, md 40px (stacks), lg
 * 58px (a centerpiece with a soft halo). In a stack every avatar after the first overlaps the
 * one before it; the border takes the color behind the stack (`ring` = the page or card).
 */
export function Avatar({
  children,
  size = "md",
  tone = "default",
  stacked = false,
  className,
}: {
  children?: ReactNode
  size?: "xs" | "sm" | "md" | "lg"
  tone?: AvatarTone
  /** Overlaps the avatar before it. */
  stacked?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative grid flex-none place-items-center rounded-full font-semibold",
        tone !== "more" && SURFACE,
        size === "xs" && "size-5 text-[9px]",
        size === "sm" && "size-8 text-[11px]",
        size === "md" && "border-background size-10 border-[3px] text-xs",
        size === "lg" &&
          "size-[58px] text-[17px] shadow-[0_0_0_8px_color-mix(in_oklab,var(--foreground)_4%,transparent),0_14px_30px_-14px_rgb(0_0_0/0.35)]",
        stacked && "-ml-2.5",
        tone === "default" && "ring-foreground/10 ring-1",
        tone === "more" && "bg-muted text-muted-foreground ring-foreground/10 ring-1",
        tone === "primary" && "ring-primary text-primary ring-2",
        tone === "ok" && "ring-2 ring-emerald-500 dark:ring-emerald-400",
        tone === "dashed" && "border-foreground/25 border-[1.5px] border-dashed",
        tone === "primary-dashed" && "border-primary text-primary border-[1.5px] border-dashed",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** A small green dot with a ring of the surface around it, on an avatar's corner: "verified". */
export function OkBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "border-card absolute -right-0.5 -bottom-0.5 size-4 rounded-full border-[3px]",
        OK_BG,
        className,
      )}
    />
  )
}

/** A row of avatars, overlapping. */
export function AvatarStack({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex items-center", className)} {...props} />
}

/** A raised pill: an icon, a line of text, maybe a tag (a notification, a status). */
export function Pill({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-2 font-medium whitespace-nowrap",
        FLOAT,
        className,
      )}
      {...props}
    />
  )
}

/** A small floating chip (a label beside a centerpiece). */
export function Chip({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        SURFACE,
        "ring-foreground/10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-[5px] text-[11px] font-medium whitespace-nowrap shadow-[0_8px_20px_-12px_rgb(0_0_0/0.3)] ring-1",
        className,
      )}
      {...props}
    />
  )
}

type TagTone = "default" | "ok" | "bad" | "primary"

/** A tiny tag inside a row ("now", "Verified", "Expired"). */
export function Tag({
  tone = "default",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: TagTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap [&_svg]:size-[11px]",
        tone === "default" && "bg-foreground/[0.07] text-foreground",
        tone === "ok" && OK_FILL,
        tone === "bad" && "bg-destructive/10 text-destructive",
        tone === "primary" && "bg-primary/10 text-primary",
        className,
      )}
      {...props}
    />
  )
}

/** A button-like chip (inside a sheet: "Activate trial", "Accept"). */
export function FakeButton({
  primary = false,
  className,
  ...props
}: ComponentProps<"span"> & { primary?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-[26px] w-fit items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium",
        primary ? "bg-primary text-primary-foreground" : "shadow-[inset_0_0_0_1px_var(--border)]",
        className,
      )}
      {...props}
    />
  )
}

/** A text field drawn in a sheet (no real input). */
export function FakeField({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "bg-foreground/[0.03] ring-foreground/10 block w-full truncate rounded-lg px-2.5 py-1.5 ring-1 ring-inset",
        className,
      )}
      {...props}
    />
  )
}

/** A text line placeholder: a soft bar standing for words. */
export function TextBar({ className }: { className?: string }) {
  return <span className={cn("bg-foreground/10 block h-1.5 rounded-full", className)} />
}

/** A small unread dot in the primary color. */
export function UnreadDot({ className }: { className?: string }) {
  return <span className={cn("bg-primary size-[7px] flex-none rounded-full", className)} />
}

/** A small green "OK" dot. */
export function OkDot({ className }: { className?: string }) {
  return <span className={cn("size-[7px] flex-none rounded-full", OK_BG, className)} />
}

/** The mouse pointer, in the primary color, pointing at what is about to be clicked. */
export function Pointer({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("text-primary size-3.5", className)}>
      <path
        d="M4 3l7.5 17 2.2-6.8L20.5 11z"
        fill="currentColor"
        stroke="var(--card)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type TimelineTone = "default" | "hot" | "hot-ok" | "ok" | "bad"

/**
 * A vertical timeline: a hairline down the left, a dot per entry, the time in mono, then the
 * entry. `hot` is "now" (primary, with a halo).
 */
export function Timeline({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "before:bg-border relative grid gap-1 pl-[18px] before:absolute before:top-4 before:bottom-4 before:left-1 before:w-px",
        className,
      )}
      {...props}
    />
  )
}

export function TimelineItem({
  time,
  tone = "default",
  children,
}: {
  time: string
  tone?: TimelineTone
  children: ReactNode
}) {
  return (
    <div className="relative flex min-h-8 items-center gap-2.5">
      <i
        className={cn(
          "absolute -left-[18px] size-[9px] rounded-full border-[1.5px]",
          tone === "default" && "border-muted-foreground bg-background",
          tone === "hot" &&
            "border-primary bg-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]",
          tone === "hot-ok" &&
            "border-emerald-500 bg-emerald-500 shadow-[0_0_0_4px_rgb(16_185_129/0.18)]",
          tone === "ok" && "border-emerald-500 bg-emerald-500",
          tone === "bad" && "border-destructive bg-destructive",
        )}
      />
      <span className={cn("text-muted-foreground min-w-9 text-[11px] leading-4", MONO)}>
        {time}
      </span>
      {children}
    </div>
  )
}

/**
 * Code slots, like the code input: `digits` fill the first ones, the next shows a caret when
 * `caret` is set. `big` is the hero size (a whole drawing about typing the code).
 */
export function CodeSlots({
  length = 6,
  digits = "",
  caret = false,
  big = false,
  dim = false,
  className,
}: {
  length?: number
  digits?: string
  caret?: boolean
  big?: boolean
  dim?: boolean
  className?: string
}) {
  const half = Math.floor(length / 2)
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {Array.from({ length }, (_, index) => {
        const digit = digits[index]
        const isCaret = caret && index === digits.length
        return (
          <span key={index} className="contents">
            {index === half && !big && <span className="bg-foreground/20 h-0.5 w-2 rounded-full" />}
            <i
              className={cn(
                "grid place-items-center not-italic",
                MONO,
                dim && "opacity-50",
                big
                  ? cn("h-10 w-[34px] rounded-[10px] text-lg font-semibold", FLOAT)
                  : "bg-foreground/[0.03] ring-foreground/10 h-[30px] w-[26px] rounded-lg ring-1 ring-inset",
                isCaret &&
                  "ring-primary shadow-[0_0_0_6px_color-mix(in_oklab,var(--primary)_16%,transparent)] ring-2",
              )}
            >
              {digit}
              {isCaret && <span className="bg-foreground h-[18px] w-[1.5px]" />}
            </i>
          </span>
        )
      })}
    </div>
  )
}
