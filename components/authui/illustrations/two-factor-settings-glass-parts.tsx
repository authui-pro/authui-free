import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file cf64454c · MIT License · https://authui.pro/license

/** The shield's outline, centred on 0,0 (84×102). */
export const SHIELD =
  "M0 -50 C18 -40 32 -38 42 -38 V0 C42 28 22 44 0 52 C-22 44 -42 28 -42 0 V-38 C-32 -38 -18 -40 0 -50 Z"

/** The glass palette: blue and violet (the setup), green and teal (on), light and dark. */
export const GLASS_HUE = {
  blue: "text-[#3d6df2] dark:text-[#3a64e0]",
  violet: "text-[#7b5cf5] dark:text-[#6a4de0]",
  green: "text-[#28b866] dark:text-[#1f9c58]",
  teal: "text-[#109a8a] dark:text-[#0f8277]",
} as const

/** A blurred colour glow (pass the hue as `text-*` and the filter's url). */
export function GlassGlow({
  cx,
  cy,
  r,
  filter,
  className,
}: {
  cx: number
  cy: number
  r: number
  filter: string
  className: string
}) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill="currentColor"
      filter={filter}
      className={cn("opacity-32 dark:opacity-42", className)}
    />
  )
}

/** The shield's glossy body: a two-hue gradient, a white sheen and a light top edge. */
export function GlassShield({
  from,
  to,
  id,
}: {
  from: keyof typeof GLASS_HUE
  to: keyof typeof GLASS_HUE
  id: string
}) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sh`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="currentColor" className={GLASS_HUE[from]} />
          <stop offset="1" stopColor="currentColor" className={GLASS_HUE[to]} />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={SHIELD} fill={`url(#${id}-sh)`} />
      <path d={SHIELD} fill={`url(#${id}-sheen)`} />
      <path
        d="M-41 -6 V-37.5 C-31 -37.5 -18 -39.5 0 -49 C18 -39.5 31 -37.5 41 -37.5 V-6"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
    </>
  )
}

/** The blur filter the glows share. */
export function GlowBlur({ id, deviation }: { id: string; deviation: number }) {
  return (
    <defs>
      <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation={deviation} />
      </filter>
    </defs>
  )
}

/** A frosted card's body and its light top edge. */
export const GLASS_CARD = "fill-card/72 stroke-foreground/10"
export const GLASS_EDGE = "stroke-white/70 dark:stroke-white/12"
/** A muted text line on glass. */
export const GLASS_LINE = "fill-muted-foreground/28"
/** The white line glyph on the shield. */
export const GLASS_GLYPH = "fill-none stroke-white"
