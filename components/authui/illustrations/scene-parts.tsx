import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file f3a52374 · MIT License · https://authui.pro/license

/**
 * Materials of the scene set: one glass, one glow, one sheen, accent tiles and status pills, so
 * every scene reads as one hand. Accents come from Tailwind's palette (shadcn has no accent hues);
 * everything neutral stays on the theme's tokens. A scene is about 300×200, its hero 96–140px,
 * text 12px and up, at most two accent hues.
 */

/** The accent hues a scene may use (two at most per scene). */
export type Hue = "blue" | "violet" | "green" | "amber" | "pink" | "teal" | "orange" | "red"

/** Text in the hue, readable on the card in light and dark. */
export const HUE_TEXT: Record<Hue, string> = {
  blue: "text-blue-600 dark:text-blue-400",
  violet: "text-violet-600 dark:text-violet-400",
  green: "text-emerald-600 dark:text-emerald-400",
  amber: "text-amber-600 dark:text-amber-400",
  pink: "text-pink-600 dark:text-pink-400",
  teal: "text-teal-600 dark:text-teal-400",
  orange: "text-orange-600 dark:text-orange-400",
  red: "text-red-600 dark:text-red-400",
}

/** A soft fill of the hue (tiles, pills, halos). */
export const HUE_TINT: Record<Hue, string> = {
  blue: "bg-blue-500/12",
  violet: "bg-violet-500/12",
  green: "bg-emerald-500/14",
  amber: "bg-amber-500/14",
  pink: "bg-pink-500/12",
  teal: "bg-teal-500/14",
  orange: "bg-orange-500/14",
  red: "bg-red-500/12",
}

/** The hue as a solid fill (a glow's colour, a pressed key, a progress arc via `bg-*`). */
export const HUE_SOLID: Record<Hue, string> = {
  blue: "bg-blue-500 dark:bg-blue-400",
  violet: "bg-violet-500 dark:bg-violet-400",
  green: "bg-emerald-500 dark:bg-emerald-400",
  amber: "bg-amber-400",
  pink: "bg-pink-500 dark:bg-pink-400",
  teal: "bg-teal-500 dark:bg-teal-400",
  orange: "bg-orange-500 dark:bg-orange-400",
  red: "bg-red-500 dark:bg-red-400",
}

/** A hairline ring in the hue. */
export const HUE_RING: Record<Hue, string> = {
  blue: "ring-blue-500/25",
  violet: "ring-violet-500/25",
  green: "ring-emerald-500/25",
  amber: "ring-amber-500/30",
  pink: "ring-pink-500/25",
  teal: "ring-teal-500/25",
  orange: "ring-orange-500/30",
  red: "ring-red-500/25",
}

/**
 * Frosted glass: the card at 60% over whatever glows behind it, blurred and saturated, a light
 * top edge and one soft shadow.
 */
export const GLASS =
  "bg-card/60 backdrop-blur-xl backdrop-saturate-150 ring-1 ring-foreground/10 shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.05),0_16px_32px_-16px_rgb(0_0_0/0.25)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_16px_32px_-16px_rgb(0_0_0/0.6)]"

/** A glossy highlight over a filled shape: lay it inside with `absolute inset-0`. */
export const SHEEN =
  "pointer-events-none absolute inset-0 rounded-[inherit] bg-linear-to-b from-white/45 via-white/5 to-transparent dark:from-white/20"

/** Root of a scene: decorative, positioned (glows and parts sit in it), 12px type. */
export function SceneRoot({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "text-foreground relative grid place-items-center text-xs leading-[1.3] select-none",
        className,
      )}
      {...props}
    />
  )
}

/** The hue at the centre of a glow (it fades to nothing at 70% of the radius). */
const HUE_GLOW: Record<Hue, string> = {
  blue: "from-blue-500/18 dark:from-blue-400/14",
  violet: "from-violet-500/18 dark:from-violet-400/14",
  green: "from-emerald-500/18 dark:from-emerald-400/14",
  amber: "from-amber-400/18 dark:from-amber-400/14",
  pink: "from-pink-500/18 dark:from-pink-400/14",
  teal: "from-teal-500/18 dark:from-teal-400/14",
  orange: "from-orange-500/18 dark:from-orange-400/14",
  red: "from-red-500/18 dark:from-red-400/14",
}

/**
 * A soft coloured glow behind the hero: a radial gradient that is transparent well inside its own
 * circle, so a picture cut tight around the scene never shows its edge. Size and place it with
 * `className` (e.g. `size-56 left-1/2 top-1/2 -translate-1/2`), about twice the hero.
 */
export function Glow({ hue, className }: { hue: Hue; className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute rounded-full bg-radial to-transparent to-70%",
        HUE_GLOW[hue],
        className,
      )}
    />
  )
}

/** An accent tile: the hue's tint, a hairline ring of it, the icon in the hue. 96px or 48px. */
export function Tile({
  hue,
  size = "lg",
  className,
  ...props
}: ComponentProps<"span"> & { hue: Hue; size?: "lg" | "sm" }) {
  return (
    <span
      className={cn(
        "relative grid flex-none place-items-center ring-1 ring-inset",
        size === "lg"
          ? "size-24 rounded-3xl [&_svg]:size-10"
          : "size-12 rounded-2xl [&_svg]:size-5",
        HUE_TINT[hue],
        HUE_RING[hue],
        HUE_TEXT[hue],
        className,
      )}
      {...props}
    />
  )
}

/** A status pill: the hue's tint and text, no border, 24px high. At most one pill per scene. */
export function Status({ hue, className, ...props }: ComponentProps<"span"> & { hue: Hue }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3",
        HUE_TINT[hue],
        HUE_TEXT[hue],
        className,
      )}
      {...props}
    />
  )
}

/** A neutral label pill: muted text in a hairline ring, 28px high. */
export function Label({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-muted-foreground ring-foreground/10 inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs whitespace-nowrap ring-1 ring-inset [&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  )
}

/** A line icon (Lucide geometry, 24 grid, 2px stroke in `currentColor`): pass its paths. */
export function Glyph({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 flex-none", className)}
      {...props}
    />
  )
}
