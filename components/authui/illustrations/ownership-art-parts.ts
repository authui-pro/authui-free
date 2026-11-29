/**
 * The parts the two ownership drawings share — a person, the crown that
 * says "owner", a member's card — as path builders, so both pictures are
 * drawn by the same hand (`transfer-empty-art.tsx`,
 * `transfer-dialog-art.tsx`). Fixed arithmetic only: the markup must be
 * the same on the server and on hydration.
 */

/** A head: a circle that does not quite meet itself. */
// Copyright (c) 2026 AuthUI · shared file e266dae7 · MIT License · https://authui.pro/license

export function headPath(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy + 0.4} C${cx - r - 0.4} ${cy - r * 1.35} ${cx + r + 0.6} ${cy - r * 1.3} ${cx + r} ${cy} C${cx + r + 0.4} ${cy + r * 1.36} ${cx - r - 0.6} ${cy + r * 1.3} ${cx - r} ${cy - 0.6}`
}

/** Shoulders under a head whose bottom is at `top`: one open arc,
 * leaning by `lean` so two people are never the same stroke. */
export function shouldersPath(cx: number, top: number, half: number, lean: number): string {
  const base = top + half * 0.9
  return `M${cx - half} ${base + 0.4} C${cx - half + 1 + lean} ${top + 2.4} ${cx + half - 1.2 + lean} ${top + 1.6} ${cx + half + 0.4} ${base - 0.3}`
}

/** The owner's crown, its band resting on `base`: a band and three
 * points, the middle one tallest — the mark the product's Owner role
 * wears nowhere else, which is why it can stand for it. */
export function crownPath(cx: number, base: number, half: number): string {
  const left = cx - half
  const right = cx + half
  return [
    `M${left + 0.3} ${base + 0.2}`,
    `L${left - 0.4} ${base - half * 0.95}`,
    `L${cx - half * 0.45} ${base - half * 0.42}`,
    `L${cx + 0.3} ${base - half * 1.28}`,
    `L${cx + half * 0.48} ${base - half * 0.4}`,
    `L${right + 0.5} ${base - half * 0.9}`,
    `L${right - 0.2} ${base + 0.4}`,
    `Q${cx} ${base + 1.2} ${left + 0.3} ${base + 0.2}`,
  ].join(" ")
}

/** A member's card: a rounded box whose long edges bow, the bow
 * alternating by `index`; it ends a little short of where it began. */
export function cardPath(
  x: number,
  y: number,
  width: number,
  height: number,
  index: number,
): string {
  const bow = index % 2 === 0 ? 0.9 : -0.8
  const right = x + width
  const bottom = y + height
  const midX = x + width / 2
  const midY = y + height / 2
  return [
    `M${x + 7} ${y + 0.4}`,
    `Q${midX} ${y - bow} ${right - 7} ${y + 0.2}`,
    `Q${right + 0.4} ${y + 0.2} ${right + 0.2} ${y + 7}`,
    `Q${right + bow} ${midY} ${right - 0.2} ${bottom - 7}`,
    `Q${right + 0.2} ${bottom + 0.3} ${right - 7} ${bottom}`,
    `Q${midX} ${bottom + bow} ${x + 7} ${bottom + 0.3}`,
    `Q${x - 0.3} ${bottom + 0.2} ${x} ${bottom - 7}`,
    `Q${x - bow} ${midY} ${x + 0.3} ${y + 7.6}`,
  ].join(" ")
}
