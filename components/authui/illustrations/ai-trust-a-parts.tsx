import { useId, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { PayGlassDefs } from "./billing-payments-glass-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file dc9e81d7 · MIT License · https://authui.pro/license

/** The AI hue (violet): sparks and tints of the AI pictures. */
export const AI_TINT_FILL = "fill-[#5a37ee] dark:fill-[#b3a1ff]"

/** Frosted glass for chips and badges: white at 70% by day, slate at 70% at night. */
export const FROST = "fill-white/70 stroke-[#14161a]/10 dark:fill-[#3c4054]/70 dark:stroke-white/18"

/** Lines drawn on the blue isometric faces (text rows on a card). */
export const ISO_ROW = "stroke-[#9fb0f5] dark:stroke-[#8b9be0]"

/** Paper under ink: the page colour, then the card (opaque on see-through cards). */
export const INK_UNDER = "fill-background stroke-none"
export const INK_PAPER = "fill-card stroke-none"

/**
 * An ink drawing of the AI pictures: the `viewBox` drawn at `width`×`height`, round ink in the
 * foreground colour, `stroke` wide in viewBox units (2.2 px at 1:1).
 */
export function TrustInkScene({
  width,
  height,
  viewBox,
  stroke = 2.2,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { width: number; height: number; viewBox: string; stroke?: number }) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width={width}
        height={height}
        viewBox={viewBox}
        fill="none"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-foreground block overflow-visible"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

/** A filled shape on paper with an ink outline: `d` drawn under, on the card, then inked. */
export function InkShape({ d, transform }: { d: string; transform?: string }) {
  return (
    <g transform={transform}>
      <path d={d} className={INK_UNDER} />
      <path d={d} className={INK_PAPER} />
      <path d={d} />
    </g>
  )
}

/**
 * A glass picture of the AI blocks (200×128 drawn at 220×141): the indigo glass gradients of the
 * payment pictures under `id` (`-a` accent, `-w` sheen, `-b1` glow) and a soft glow behind.
 */
export function TrustGlassScene({
  glow,
  className,
  children,
  ...props
}: Omit<ComponentProps<"div">, "children"> & {
  glow: { cx: number; cy: number; rx: number; ry: number }
  children: (id: string) => ReactNode
}) {
  const id = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg width="220" height="141" viewBox="0 0 200 128" fill="none" className="block">
        <PayGlassDefs id={id} tone="indigo" />
        <ellipse {...glow} fill={`url(#${id}-b1)`} />
        {children(id)}
      </svg>
    </SceneRoot>
  )
}

/** A four-pointed glass spark centred on (x, y), arm `r`. */
export function GlassSpark({
  x,
  y,
  r,
  className,
}: {
  x: number
  y: number
  r: number
  className?: string
}) {
  const k = r * 0.3
  return (
    <path
      d={`M${x} ${y - r}l${k} ${r - k} ${r - k} ${k} ${k - r} ${k} ${-k} ${r - k} ${-k} ${k - r} ${k - r} ${-k} ${r - k} ${-k}z`}
      className={cn(AI_TINT_FILL, className)}
    />
  )
}
