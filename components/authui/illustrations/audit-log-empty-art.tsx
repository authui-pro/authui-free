import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file bd92274f · MIT License · https://authui.pro/license

/**
 * The audit log's empty picture: the feed it would show, with nothing in
 * it — a day's label and three entries, each a face, a sentence and a
 * time, fading downwards to say "nothing further".
 *
 * A picture rather than an icon (Discord's and Reddit's logs show one,
 * not a 16px glyph), and in pencil like every other picture of an empty
 * place in the product — `PencilSketch` owns the grain and says why the
 * paths are fixed data.
 *
 * `locked` is the same feed with a padlock beside it, for the pane on a
 * plan that records the log and does not open it: the rows are there,
 * the reader is not let in. One drawing for both so the locked pane and
 * the open-but-empty one are visibly the same place.
 */
const ROWS = [
  { y: 34, line: 96, opacity: 1 },
  { y: 72, line: 74, opacity: 0.6 },
  { y: 110, line: 86, opacity: 0.32 },
] as const
const ROW = { x: 60, width: 200, height: 28 } as const

/** A rounded row whose long edges bow a little — the bow alternates by
 * index so no two rows are the same stroke. */
function rowPath(y: number, index: number): string {
  const bow = index % 2 === 0 ? 0.9 : -0.8
  const { x } = ROW
  const right = x + ROW.width
  const bottom = y + ROW.height
  const midX = x + ROW.width / 2
  return [
    `M${x + 6} ${y + 0.4}`,
    `Q${midX} ${y - bow} ${right - 6} ${y + 0.2}`,
    `Q${right + 0.4} ${y + 0.2} ${right + 0.2} ${y + 6}`,
    `L${right - 0.2} ${bottom - 6}`,
    `Q${right + 0.2} ${bottom + 0.3} ${right - 6} ${bottom}`,
    `Q${midX} ${bottom + bow} ${x + 6} ${bottom + 0.3}`,
    `Q${x - 0.3} ${bottom + 0.2} ${x} ${bottom - 6}`,
    `L${x + 0.3} ${y + 6}`,
    `Q${x} ${y + 0.2} ${x + 6} ${y + 0.4}`,
  ].join(" ")
}

/** A face: a circle that does not quite meet itself. */
function facePath(cx: number, cy: number): string {
  return `M${cx - 6} ${cy + 0.4} C${cx - 6.4} ${cy - 8} ${cx + 6.6} ${cy - 7.8} ${cx + 6} ${cy} C${cx + 6.4} ${cy + 8.2} ${cx - 6.6} ${cy + 7.8} ${cx - 6} ${cy - 0.6}`
}

export type AuditLogEmptyArtProps = SVGProps<SVGSVGElement> & {
  /** Draws the padlock beside the feed — the pane on a plan that cannot
   * read the log. */
  locked?: boolean
}

export function AuditLogEmptyArt({ locked = false, ...props }: AuditLogEmptyArtProps) {
  return (
    <PencilSketch viewBox="0 0 320 150" {...props}>
      {/* The feed moves over to make room for the lock, so either
       * picture is centred as a whole. */}
      <g transform={locked ? "translate(-24 0)" : undefined}>
        {/* The day's label. */}
        <path d="M64 20.4 C74 19.6 86 21 98 20" strokeOpacity={0.4} />
        {ROWS.map(({ y, line, opacity }, index) => (
          <g key={y} opacity={opacity}>
            <path d={rowPath(y, index)} strokeOpacity={0.6} />
            {/* A face, the sentence, the time on the right — a feed
             * row's three parts, which is what makes this read as a
             * log. The sentence is gone over twice. */}
            <path d={facePath(78, y + 14)} strokeOpacity={0.55} />
            <path
              d={`M94 ${y + 13.6} C${94 + line / 3} ${y + 12.8} ${94 + (2 * line) / 3} ${y + 14.6} ${94 + line} ${y + 13.4}`}
              strokeOpacity={0.5}
            />
            <path
              d={`M96 ${y + 15.4} C${96 + line / 3} ${y + 14.8} ${92 + (2 * line) / 3} ${y + 16} ${90 + line} ${y + 15.2}`}
              strokeOpacity={0.2}
            />
            <path d={`M226 ${y + 14} L246 ${y + 13.6}`} strokeOpacity={0.35} />
          </g>
        ))}
      </g>

      {locked ? (
        <>
          {/* The shackle, then the body with its keyhole. */}
          <path
            d="M263.6 68 C263 44.6 289.4 44.4 288.6 67.6"
            strokeWidth={1.8}
            strokeOpacity={0.7}
          />
          <path d="M266.6 67 C266.4 49.4 285.8 49.6 285.6 66.8" strokeOpacity={0.25} />
          <path
            d="M260 68.4 C272 67.4 281 69 292.4 68 Q296.2 68.2 296 72 C296.8 80 295.4 88 296.2 95.6 Q296 99.4 292 99.2 C281 100.2 271 98.6 260.2 99.6 Q256.2 99.4 256.4 95.6 C255.6 88 257 80 256.2 72.2 Q256.4 68.2 260 68.4"
            strokeOpacity={0.7}
          />
          <path
            d="M273.6 81 C273.4 76.8 279 76.8 278.8 81 C279 85 273.4 85.2 273.6 81 M276.2 84.4 L276.4 91.6"
            strokeOpacity={0.65}
          />
          <path d="M284 95 L291.4 84 M288.4 96 L293 89" strokeWidth={1} strokeOpacity={0.22} />
        </>
      ) : null}
    </PencilSketch>
  )
}
