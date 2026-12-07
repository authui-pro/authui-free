import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  ArtSvg,
  Card,
  ICON,
  ICON_PROPS,
  SLAB,
  T,
  T_MUTED,
  WARN_DOT,
  WARN_TEXT,
  WARN_TINT,
} from "./teams-ui-scene-parts"

// Copyright (c) 2026 AuthUI · shared file b8e029a0 · MIT License · https://authui.pro/license

/**
 * UI fragments: a guest's shared project "Website redesign · Can edit" and, under it, an amber
 * "Until Dec 31" chip: access that ends on a date.
 */
export function GuestAccessChipsUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <ArtSvg width={176} height={96} scale={1.5}>
        <rect x="6" y="8" width="158" height="40" rx="8" className={SLAB} />
        <Card x={4} y={4} width={158} height={40} rx={8} />
        <rect x="12" y="14" width="20" height="20" rx="6" className="fill-muted" />
        <path d="M16.5 19.5h4l1.5 2h6v8h-11.5z" className={ICON} {...ICON_PROPS} />
        <text x="40" y="22" className={T}>
          Website redesign
        </text>
        <text x="40" y="37" className={T_MUTED}>
          Can edit
        </text>
        <rect x="30" y="58" width="144" height="32" rx="8" className={SLAB} />
        <Card x={28} y={54} width={144} height={32} rx={8} />
        <rect x="36" y="61" width="128" height="18" rx="5" className={WARN_TINT} />
        <circle cx="46" cy="70" r="3.5" className={WARN_DOT} />
        <text x="54" y="74.5" className={`${WARN_TEXT} text-xs font-medium`}>
          Until Dec 31
        </text>
      </ArtSvg>
    </SceneRoot>
  )
}
