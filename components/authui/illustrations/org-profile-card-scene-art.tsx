import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import { ACC_FILL, ACC_STROKE, ACC_TINT, ArtSvg, ICON_PROPS } from "./teams-ui-scene-parts"

// Copyright (c) 2026 AuthUI · shared file b8bbadeb · MIT License · https://authui.pro/license

/** A skeleton line of the profile card. */
const BAR = "fill-muted-foreground/40"

/**
 * An organization's profile card (a blue building tile, name and detail lines) over a second
 * sheet, with a round blue lock on its corner: read-only for members.
 */
export function OrgProfileCardSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <ArtSvg width={136} height={88} scale={2}>
        <rect x="22" y="2" width="112" height="72" rx="10" className="fill-background" />
        <rect
          x="22"
          y="2"
          width="112"
          height="72"
          rx="10"
          strokeWidth="1.5"
          className="fill-muted stroke-border dark:stroke-input"
        />
        <rect x="2" y="12" width="118" height="74" rx="10" className="fill-background" />
        <rect
          x="2"
          y="12"
          width="118"
          height="74"
          rx="10"
          strokeWidth="1.5"
          className="fill-card stroke-border dark:stroke-input"
        />
        <rect x="14" y="24" width="28" height="28" rx="8" className={ACC_FILL} />
        <path
          d="M23.5 45V31h9v14M26.5 35h3M26.5 39.5h3"
          {...ICON_PROPS}
          strokeWidth={2}
          className="stroke-white dark:stroke-zinc-950"
        />
        <rect x="52" y="27" width="50" height="8" rx="4" className="fill-muted-foreground" />
        <rect x="52" y="41" width="34" height="7" rx="3.5" className={BAR} />
        <rect x="14" y="62" width="88" height="7" rx="3.5" className={BAR} />
        <rect x="14" y="74" width="56" height="6" rx="3" className={BAR} />
        <circle cx="114" cy="68" r="17" className="fill-background" />
        <circle cx="114" cy="68" r="17" className={ACC_TINT} />
        <g
          transform="translate(105 59) scale(.75)"
          className={ACC_STROKE}
          {...ICON_PROPS}
          strokeWidth={2}
        >
          <rect width="18" height="11" x="3" y="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </g>
      </ArtSvg>
    </SceneRoot>
  )
}
