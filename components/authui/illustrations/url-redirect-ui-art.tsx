import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import {
  ArtSvg,
  Card,
  ICON,
  ICON_PROPS,
  OK_DOT,
  OK_TEXT,
  OK_TINT,
  SLAB,
} from "./teams-ui-scene-parts"

// Copyright (c) 2026 AuthUI · shared file 91d924b4 · MIT License · https://authui.pro/license

/** A chain-link icon at the left of a URL row. */
function LinkGlyph({ y }: { y: number }) {
  return (
    <g transform={`translate(30 ${y})`} className={ICON} {...ICON_PROPS}>
      <path d="M6.5 9.5a3.5 3.5 0 0 0 5 .4l2-2a3.5 3.5 0 0 0-5-5l-1.2 1.2" />
      <path d="M9.5 6.5a3.5 3.5 0 0 0-5-.4l-2 2a3.5 3.5 0 0 0 5 5l1.2-1.2" />
    </g>
  )
}

/**
 * UI fragments: the old address "/example-inc" struck through, a curved arrow down to the new
 * "/example-hq" with a green "30 days" pill: the old URL redirects for a month.
 */
export function UrlRedirectUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <ArtSvg width={240} height={150} scale={1.25}>
        <rect x="22" y="18" width="200" height="40" rx="10" className={SLAB} />
        <Card x={18} y={14} width={200} height={40} rx={10} />
        <LinkGlyph y={26} />
        <text x="54" y="38" className="fill-muted-foreground font-mono text-xs">
          /example-inc
        </text>
        <path d="M52 34H146" strokeWidth="1.5" className="stroke-muted-foreground" />
        <path d="M118 60 C118 74 124 80 136 84" className={ICON} {...ICON_PROPS} />
        <path d="M130 78l6 6-8 3" className={ICON} {...ICON_PROPS} />
        <rect x="22" y="92" width="214" height="44" rx="10" className={SLAB} />
        <Card x={18} y={88} width={214} height={44} rx={10} />
        <LinkGlyph y={102} />
        <text x="54" y="115" className="fill-foreground font-mono text-[13px] font-medium">
          /example-hq
        </text>
        <rect x="149" y="99" width="74" height="22" rx="11" className={OK_TINT} />
        <circle cx="161" cy="110" r="3.5" className={OK_DOT} />
        <text x="169" y="114.5" className={`${OK_TEXT} text-xs font-medium`}>
          30 days
        </text>
      </ArtSvg>
    </SceneRoot>
  )
}
