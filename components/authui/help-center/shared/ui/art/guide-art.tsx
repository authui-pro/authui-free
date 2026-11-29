import { useId, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import type { GuideCategory } from "../../api/guides"

// Copyright (c) 2026 AuthUI · shared file ed853f5b · MIT License · https://authui.pro/license

/** The Glass look of `glass.tsx`, drawn for a small square tile. */
const GL = {
  rimOn: "stroke-foreground/12 dark:stroke-foreground/16",
  bar: "fill-foreground/15 dark:fill-foreground/20",
  guide: "fill-none stroke-muted-foreground/45",
  spark: "fill-primary",
  glyph: "fill-none stroke-primary-foreground",
  glyphFill: "fill-primary-foreground",
  edge: "fill-none stroke-white/55 dark:stroke-white/30",
  accentLine: "fill-none stroke-primary",
} as const

const STOP = {
  b1: "text-primary/20 dark:text-primary/25",
  b2: "text-primary/12 dark:text-primary/15",
  shadow: "text-foreground/20 dark:text-black/60",
  hi: "text-background dark:text-foreground/25",
  lo: "text-muted dark:text-foreground/8",
  a1: "text-primary/55 dark:text-primary/80",
  a2: "text-primary/80 dark:text-primary",
  sheen: "text-white/55 dark:text-white/15",
} as const

function Radial({ id, tone }: { id: string; tone: string }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor="currentColor" className={tone} />
      <stop offset="1" stopColor="currentColor" stopOpacity="0" className={tone} />
    </radialGradient>
  )
}

function Linear({ id, from, to, x2 = 0 }: { id: string; from: string; to: string; x2?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2="1">
      <stop offset="0" stopColor="currentColor" className={from} />
      <stop offset="1" stopColor="currentColor" className={to} />
    </linearGradient>
  )
}

const SPARK = "M0 -8q1.6 6 7.6 7.6-6 1.6-7.6 7.6-1.6-6-7.6-7.6 6-1.6 7.6-7.6z"

/**
 * A 96×96 tile with what every guide picture shares: two soft blobs, a shadow, two sparkles and
 * the gradients under `id` (`-t` glass body, `-a` accent body, `-w` sheen).
 */
function GuideTile({
  id,
  className,
  shadow = 26,
  children,
}: {
  id: string
  className?: string
  shadow?: number
  children: ReactNode
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={cn("block size-14 shrink-0", className)}
    >
      <defs>
        <Radial id={`${id}-b1`} tone={STOP.b1} />
        <Radial id={`${id}-b2`} tone={STOP.b2} />
        <Radial id={`${id}-sh`} tone={STOP.shadow} />
        <Linear id={`${id}-t`} from={STOP.hi} to={STOP.lo} />
        <Linear id={`${id}-a`} from={STOP.a1} to={STOP.a2} x2={0.4} />
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="currentColor" className={STOP.sheen} />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0" className={STOP.sheen} />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill={`url(#${id}-b1)`} />
      <circle cx="74" cy="24" r="22" fill={`url(#${id}-b2)`} />
      <ellipse cx="48" cy="86" rx={shadow} ry="3.5" fill={`url(#${id}-sh)`} />
      {children}
      <path d={SPARK} transform="translate(84 14) scale(0.55)" opacity="0.8" className={GL.spark} />
      <path d={SPARK} transform="translate(10 72) scale(0.4)" opacity="0.6" className={GL.spark} />
    </svg>
  )
}

/** Fills `d` as the accent glass: body, sheen and (optionally) a lit top edge. */
function AccentShape({ id, d, edge }: { id: string; d: string; edge?: string }) {
  return (
    <>
      <path d={d} fill={`url(#${id}-a)`} />
      <path d={d} fill={`url(#${id}-w)`} />
      {edge ? <path d={edge} strokeWidth="1.5" strokeLinecap="round" className={GL.edge} /> : null}
    </>
  )
}

const FLAG = "M38 20 C46 14 54 26 70 19 V45 C54 52 46 40 38 46 Z"

/** A glass flag planted on a little hill: getting started. */
export function StartGuideArt({ className }: { className?: string }) {
  const id = useId()
  return (
    <GuideTile id={id} className={className} shadow={30}>
      <path
        d="M16 84 C22 70 34 64 48 64 S74 70 80 84 Z"
        fill={`url(#${id}-t)`}
        strokeLinejoin="round"
        className={GL.rimOn}
      />
      <rect
        x="33"
        y="14"
        width="5"
        height="62"
        rx="2.5"
        fill={`url(#${id}-t)`}
        className={GL.rimOn}
      />
      <AccentShape id={id} d={FLAG} edge="M39 19.5 C46 14 54 25.5 69 19" />
      <circle cx="35.5" cy="12" r="4" className="fill-primary" />
      <path d="M48 76 h16" strokeWidth="2" strokeLinecap="round" className={GL.guide} />
    </GuideTile>
  )
}

/** A glass login card with a password and an accent key: sign-in and SSO. */
export function SignInGuideArt({ className }: { className?: string }) {
  const id = useId()
  return (
    <GuideTile id={id} className={className}>
      <g transform="rotate(6 58 34)">
        <rect
          x="34"
          y="14"
          width="48"
          height="38"
          rx="9"
          fill={`url(#${id}-t)`}
          className={GL.rimOn}
        />
        <circle cx="45" cy="26" r="4.5" className={GL.bar} />
        <rect x="53" y="23.5" width="21" height="5" rx="2.5" className={GL.bar} />
        <rect x="41" y="35" width="34" height="10" rx="5" className="fill-primary/15" />
        <g className="fill-primary">
          <circle cx="48" cy="40" r="1.8" />
          <circle cx="54" cy="40" r="1.8" />
          <circle cx="60" cy="40" r="1.8" />
          <circle cx="66" cy="40" r="1.8" />
        </g>
      </g>
      <g transform="rotate(-28 34 62)">
        <AccentShape
          id={id}
          d="M34 48 a14 14 0 1 1 0 28 a14 14 0 0 1 -13.5 -10.5 H20 V58.5 h.5 A14 14 0 0 1 34 48 Z M46 58 H80 a3 3 0 0 1 3 3 v2 a3 3 0 0 1 -3 3 H78 v8 a2.5 2.5 0 0 1 -5 0 v-8 H69 v6 a2.5 2.5 0 0 1 -5 0 v-6 H46 Z"
          edge="M24.5 55 A14 14 0 0 1 43 50.5"
        />
        <circle cx="34" cy="62" r="5" fill={`url(#${id}-t)`} className={GL.rimOn} />
      </g>
    </GuideTile>
  )
}

/** A glass invoice behind an accent card: billing and plans. */
export function BillingGuideArt({ className }: { className?: string }) {
  const id = useId()
  return (
    <GuideTile id={id} className={className}>
      <g transform="rotate(-8 42 38)">
        <path
          d="M20 18 a6 6 0 0 1 6 -6 H58 a6 6 0 0 1 6 6 V62 l-5.5 -4 -5.5 4 -5.5 -4 -5.5 4 -5.5 -4 -5.5 4 -5.5 -4 -5.5 4 Z"
          fill={`url(#${id}-t)`}
          strokeLinejoin="round"
          className={GL.rimOn}
        />
        <rect x="27" y="20" width="22" height="5" rx="2.5" className={GL.bar} />
        <rect x="27" y="30" width="30" height="4" rx="2" className={GL.bar} />
        <rect x="27" y="38" width="16" height="4" rx="2" className={GL.bar} />
      </g>
      <g transform="rotate(-6 56 62)">
        <AccentShape
          id={id}
          d="M38 44 H78 a7 7 0 0 1 7 7 V73 a7 7 0 0 1 -7 7 H38 a7 7 0 0 1 -7 -7 V51 a7 7 0 0 1 7 -7 Z"
          edge="M33 49 a7 7 0 0 1 5 -3.5 H78 a7 7 0 0 1 5 3.5"
        />
        <rect x="31" y="52" width="54" height="6" className="fill-black/20 dark:fill-black/30" />
        <rect x="37" y="63" width="10" height="8" rx="2" opacity=".85" className={GL.glyphFill} />
        <rect x="60" y="70" width="18" height="3" rx="1.5" opacity=".7" className={GL.glyphFill} />
      </g>
    </GuideTile>
  )
}

const PERSON = (x: number, y: number, r: number) =>
  `M${x} ${y - r * 2.6} a${r} ${r} 0 1 1 0 ${r * 2} a${r} ${r} 0 1 1 0 ${-r * 2} Z ` +
  `M${x - r * 2.1} ${y + r * 1.9} a${r * 2.1} ${r * 2.1} 0 0 1 ${r * 4.2} 0 V${y + r * 2.2} ` +
  `a${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.6} ${r * 0.6} H${x - r * 1.5} ` +
  `a${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.6} ${-r * 0.6} Z`

/** A glass teammate behind an accent one: teams and roles. */
export function TeamsGuideArt({ className }: { className?: string }) {
  const id = useId()
  return (
    <GuideTile id={id} className={className}>
      <path
        d={PERSON(62, 44, 8.5)}
        fill={`url(#${id}-t)`}
        strokeLinejoin="round"
        className={GL.rimOn}
      />
      <AccentShape
        id={id}
        d={PERSON(40, 54, 10)}
        edge="M31.5 32 a10 10 0 0 1 9 -4.5 M23 66 a21 21 0 0 1 9 -10"
      />
      <g transform="translate(76 70)">
        <circle r="10.5" className="fill-background" />
        <circle r="9" fill={`url(#${id}-t)`} className={GL.rimOn} />
        <path
          d="M-4 0h8M0 -4v8"
          strokeWidth="2.5"
          strokeLinecap="round"
          className={GL.accentLine}
        />
      </g>
    </GuideTile>
  )
}

/** An accent tile with code brackets and a glass plug badge: API and integrations. */
export function ApiGuideArt({ className }: { className?: string }) {
  const id = useId()
  return (
    <GuideTile id={id} className={className}>
      <AccentShape
        id={id}
        d="M33 16 H63 a15 15 0 0 1 15 15 V61 a15 15 0 0 1 -15 15 H33 a15 15 0 0 1 -15 -15 V31 a15 15 0 0 1 15 -15 Z"
        edge="M18 31 a15 15 0 0 1 15 -15 H63 a15 15 0 0 1 15 15"
      />
      <path
        d="M38 36 l-10 10 10 10 M58 36 l10 10 -10 10 M51 32 l-6 28"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={GL.glyph}
      />
      <g transform="translate(74 70)">
        <circle r="16" className="fill-background" />
        <circle r="14" fill={`url(#${id}-t)`} className={GL.rimOn} />
        <g
          transform="translate(-8 -8) scale(0.667)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={GL.accentLine}
        >
          <path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
        </g>
      </g>
    </GuideTile>
  )
}

const SHIELD =
  "M0 -50 C18 -40 32 -38 42 -38 V0 C42 28 22 44 0 52 C-22 44 -42 28 -42 0 V-38 C-32 -38 -18 -40 0 -50 Z"

/** An accent shield with a check inside a faint halo shield: security and privacy. */
export function SecurityGuideArt({ className }: { className?: string }) {
  const id = useId()
  return (
    <GuideTile id={id} className={className} shadow={22}>
      <g transform="translate(48 46)">
        <path
          d={SHIELD}
          transform="scale(0.8)"
          vectorEffect="non-scaling-stroke"
          className="fill-card/35 stroke-primary/30"
        />
        <g transform="scale(0.64)">
          <AccentShape
            id={id}
            d={SHIELD}
            edge="M-41 -6 V-37.5 C-31 -37.5 -18 -39.5 0 -49 C18 -39.5 31 -37.5 41 -37.5 V-6"
          />
        </g>
        <path
          d="M-10 1 l7 7 13 -15"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={GL.glyph}
        />
      </g>
    </GuideTile>
  )
}

const GUIDE_ART: Record<GuideCategory["icon"], (props: { className?: string }) => ReactNode> = {
  flag: StartGuideArt,
  key: SignInGuideArt,
  card: BillingGuideArt,
  users: TeamsGuideArt,
  code: ApiGuideArt,
  lock: SecurityGuideArt,
}

/** A guide category's picture, by its `icon`; 56px square unless `className` sizes it. */
export function GuideArt({
  category,
  className,
}: {
  category: GuideCategory["icon"]
  className?: string
}) {
  const Picture = GUIDE_ART[category]
  return <Picture className={className} />
}
