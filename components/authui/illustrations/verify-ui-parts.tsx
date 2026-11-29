import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 4f1112ba · MIT License · https://authui.pro/license

/** The state a verify picture shows: a code on its way, done, ran out, blocked. */
export type VerifyTone = "info" | "ok" | "warn" | "bad"

/** The state's colour as text (and `currentColor`). */
export const TONE_TEXT: Record<VerifyTone, string> = {
  info: "text-blue-600 dark:text-blue-400",
  ok: "text-emerald-600 dark:text-emerald-400",
  warn: "text-orange-700 dark:text-orange-400",
  bad: "text-red-600 dark:text-red-400",
}

/**
 * The card colour laid over the page colour: opaque even where a theme's card is see-through
 * (glass themes), so pieces stacked behind don't show through.
 */
export const OPAQUE_CARD = "bg-background bg-linear-to-r from-card to-card"

/** An opaque tint of the state over the card (chips, icon boxes, avatars). */
export const TONE_TINT: Record<VerifyTone, string> = {
  info: `${OPAQUE_CARD} shadow-[inset_0_0_0_99px_rgb(59_130_246/0.14)] dark:shadow-[inset_0_0_0_99px_rgb(96_165_250/0.14)]`,
  ok: `${OPAQUE_CARD} shadow-[inset_0_0_0_99px_rgb(16_185_129/0.14)] dark:shadow-[inset_0_0_0_99px_rgb(52_211_153/0.14)]`,
  warn: `${OPAQUE_CARD} shadow-[inset_0_0_0_99px_rgb(249_115_22/0.14)] dark:shadow-[inset_0_0_0_99px_rgb(251_146_60/0.14)]`,
  bad: `${OPAQUE_CARD} shadow-[inset_0_0_0_99px_rgb(239_68_68/0.14)] dark:shadow-[inset_0_0_0_99px_rgb(248_113_113/0.14)]`,
}

/** A hairline of the state. */
const TONE_BORDER: Record<VerifyTone, string> = {
  info: "border-blue-500/30 dark:border-blue-400/30",
  ok: "border-emerald-500/30 dark:border-emerald-400/30",
  warn: "border-orange-500/30 dark:border-orange-400/30",
  bad: "border-red-500/30 dark:border-red-400/30",
}

/** A focused code slot in the state: a solid border and a soft 3px ring. */
const TONE_FOCUS: Record<VerifyTone, string> = {
  info: "border-blue-600 ring-[3px] ring-blue-500/20 dark:border-blue-400 dark:ring-blue-400/20",
  ok: "border-emerald-600 ring-[3px] ring-emerald-500/20 dark:border-emerald-400 dark:ring-emerald-400/20",
  warn: "border-orange-600 ring-[3px] ring-orange-500/20 dark:border-orange-400 dark:ring-orange-400/20",
  bad: "border-red-600 ring-[3px] ring-red-500/20 dark:border-red-400 dark:ring-red-400/20",
}

/** A code slot that was typed wrong: the state's colour on border and digit. */
const TONE_WRONG: Record<VerifyTone, string> = {
  info: "border-blue-600/70 text-blue-600 dark:border-blue-400/70 dark:text-blue-400",
  ok: "border-emerald-600/70 text-emerald-600 dark:border-emerald-400/70 dark:text-emerald-400",
  warn: "border-orange-600/70 text-orange-700 dark:border-orange-400/70 dark:text-orange-400",
  bad: "border-red-600/70 text-red-600 dark:border-red-400/70 dark:text-red-400",
}

/** The faint skeleton line in the state (a page's heading still loading). */
export const TONE_SKELETON: Record<VerifyTone, string> = {
  info: "bg-blue-500/25 dark:bg-blue-400/25",
  ok: "bg-emerald-500/25 dark:bg-emerald-400/25",
  warn: "bg-orange-500/25 dark:bg-orange-400/25",
  bad: "bg-red-500/25 dark:bg-red-400/25",
}

/** A piece of UI's shadow: a hairline drop and one soft, wide shade. */
const PIECE_SHADOW =
  "shadow-[0_1px_2px_rgb(0_0_0/0.05),0_12px_28px_-14px_rgb(20_22_26/0.28)] dark:shadow-[0_1px_2px_rgb(0_0_0/0.05),0_12px_28px_-14px_rgb(0_0_0/0.5)]"

/** A UI-fragments picture: a 280×148 stage the pieces are placed on. */
export function UiScene({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[148px] w-[280px] leading-[1.2]">{children}</div>
    </SceneRoot>
  )
}

/**
 * A piece of product UI centred on the stage: a card with a border and a shadow. `back` makes it
 * the muted sheet behind (a little smaller, as if further away).
 */
export function Piece({
  back = false,
  className,
  ...props
}: ComponentProps<"div"> & { back?: boolean }) {
  return (
    <div
      className={cn(
        "border-border absolute left-1/2 -translate-x-1/2 rounded-xl border",
        back
          ? "bg-background from-muted to-muted top-1 w-[236px] origin-top scale-[.96] bg-linear-to-r"
          : [OPAQUE_CARD, "top-[66px]"],
        PIECE_SHADOW,
        className,
      )}
      {...props}
    />
  )
}

/** A notification row: an icon box, a title over a line, a time on the right (or an action). */
export function NoticeRow({
  icon,
  title,
  line,
  end,
  className,
}: {
  icon: ReactNode
  title: ReactNode
  line: ReactNode
  end: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex items-center gap-2.5 px-3 py-2.5 text-left", className)}>
      {icon}
      <span className="grid min-w-0 gap-[3px]">
        <span className="font-semibold">{title}</span>
        <span className="text-muted-foreground whitespace-nowrap">{line}</span>
      </span>
      {end}
    </div>
  )
}

/** A 30px icon box tinted in the state (or `solid`: the brand's primary fill). */
export function IconBox({
  tone,
  solid = false,
  className,
  ...props
}: ComponentProps<"span"> & { tone?: VerifyTone; solid?: boolean }) {
  return (
    <span
      className={cn(
        "grid size-[30px] flex-none place-items-center rounded-lg",
        solid ? "bg-primary text-primary-foreground" : tone && [TONE_TINT[tone], TONE_TEXT[tone]],
        className,
      )}
      {...props}
    />
  )
}

/** A code in a line of text: mono, in the foreground colour. */
export function CodeText({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("text-foreground font-mono font-semibold", className)} {...props} />
}

/** "now", top right of a notification. */
export function Time({ children }: { children: ReactNode }) {
  return <span className="text-muted-foreground ml-auto self-start">{children}</span>
}

/**
 * A row of six code slots. `digits` fill from the left; `caret` puts the focused slot after them.
 * `look`: `dim` (spent code, muted) or `wrong` (typed wrong, in the state's colour).
 */
export function CodeSlots({
  digits,
  caret = false,
  tone = "info",
  look,
  className,
}: {
  digits: string
  caret?: boolean
  tone?: VerifyTone
  look?: "dim" | "wrong"
  className?: string
}) {
  const slots = Array.from({ length: 6 }, (_, i) => digits[i] ?? "")
  return (
    <div className={cn("flex gap-1.5 p-2.5", className)}>
      {slots.map((digit, i) => (
        <span
          key={i}
          className={cn(
            "border-input grid h-9 w-7 place-items-center rounded-lg border font-mono text-[15px] leading-none font-semibold",
            look === "dim" ? "bg-muted text-muted-foreground" : OPAQUE_CARD,
            look === "wrong" && TONE_WRONG[tone],
            caret && i === digits.length && TONE_FOCUS[tone],
          )}
        >
          {digit}
          {caret && i === digits.length && <span className="bg-foreground h-4 w-[1.5px]" />}
        </span>
      ))}
    </div>
  )
}

/** A status chip centred on the stage at `className`'s top, tinted in the state (or neutral). */
export function Chip({
  tone,
  className,
  ...props
}: ComponentProps<"span"> & { tone?: VerifyTone }) {
  return (
    <span
      className={cn(
        "absolute left-1/2 flex h-7 -translate-x-1/2 items-center gap-1.5 rounded-full border px-3 text-xs leading-none font-semibold whitespace-nowrap [&_svg]:size-3.5 [&_svg]:stroke-[2.2]",
        tone
          ? [TONE_TINT[tone], TONE_TEXT[tone], TONE_BORDER[tone]]
          : [OPAQUE_CARD, "text-muted-foreground border-border"],
        className,
      )}
      {...props}
    />
  )
}

/** A skeleton line (muted, 8px), `className` sets its width. */
export function SkeletonLine({ className }: { className?: string }) {
  return <span className={cn("bg-muted block h-2 rounded-sm", className)} />
}

/** A browser window opened from the email's link: three dots, the address, then `children`. */
export function LinkWindow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Piece className={cn("top-1.5 w-[248px] overflow-hidden", className)}>
      <div className="border-border flex items-center gap-[5px] border-b px-2.5 py-2">
        <span className="bg-input size-[7px] rounded-full" />
        <span className="bg-input size-[7px] rounded-full" />
        <span className="bg-input size-[7px] rounded-full" />
        <span className="bg-muted text-muted-foreground ml-1.5 flex h-[22px] flex-1 items-center overflow-hidden rounded-md px-2 font-mono text-xs leading-none font-medium whitespace-nowrap">
          example.com/verify?t=…
        </span>
      </div>
      <div className="flex items-center justify-center gap-3 p-3.5">{children}</div>
    </Piece>
  )
}

/** The three skeleton lines of a page that is loading (the first one in the state's colour). */
export function PageLines({ tone }: { tone: VerifyTone }) {
  return (
    <span className="grid flex-1 gap-[7px]">
      <SkeletonLine className={cn("w-[70%]", TONE_SKELETON[tone])} />
      <SkeletonLine className="w-[92%]" />
      <SkeletonLine className="w-[54%]" />
    </span>
  )
}
