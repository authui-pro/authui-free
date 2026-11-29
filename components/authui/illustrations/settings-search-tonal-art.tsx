import type { ComponentProps } from "react"

import { sparkle, TONAL as T, TonalScene } from "./two-factor-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file 54b96fe9 · MIT License · https://authui.pro/license

/** A flat settings card with three sliders and a big magnifier over it: nothing found. */
export function SettingsSearchTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene className={className} {...props}>
      <rect x="60" y="34" width="100" height="78" rx="18" className={T.surface} />
      <rect x="76" y="50" width="68" height="7" rx="3.5" className={T.indigo} />
      <rect x="76" y="70" width="68" height="7" rx="3.5" className={T.indigo} />
      <rect x="76" y="90" width="68" height="7" rx="3.5" className={T.indigo} />
      <circle cx="94" cy="53.5" r="8" className={T.onIndigo} />
      <circle cx="128" cy="73.5" r="8" className={T.onIndigo} />
      <circle cx="106" cy="93.5" r="8" className={T.onIndigo} />
      <rect
        x="170"
        y="104"
        width="13"
        height="34"
        rx="6.5"
        transform="rotate(-45 176.5 121)"
        className={T.onIndigo}
      />
      <circle cx="164" cy="98" r="24" className={T.onIndigo} />
      <circle cx="164" cy="98" r="15" className={T.pink} />
      <path d={sparkle(188, 18)} className={T.indigo} />
      <circle cx="48" cy="56" r="6" className={T.yellow} />
      <circle cx="66" cy="124" r="4" className={T.onIndigo} />
      <circle cx="200" cy="66" r="4" className={T.pinkDeep} />
    </TonalScene>
  )
}
