import type { ComponentProps } from "react"

import { InkPaper, PrefsInkScene } from "./prefs-ink-parts"
import { INK_BLOB, INK_BLOB_SOFT } from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file f2556636 · MIT License · https://authui.pro/license

/** Ink drawing: a globe on a yellow blob with a map pin above it and a clock below: no region yet. */
export function RegionEmptyInkArt(props: ComponentProps<"div">) {
  return (
    <PrefsInkScene width={240} height={132} {...props}>
      <g transform="translate(-46 -14)">
        <path
          d="M128 36 C156 16 212 20 228 52 C244 84 220 128 176 134 C134 140 106 116 107 84 C108 64 114 48 128 36Z"
          className={INK_BLOB}
        />
        <ellipse cx="252" cy="124" rx="13" ry="9" className={INK_BLOB_SOFT} />
        <InkPaper d="M158 32 C188 31 211 55 211 83 C212 112 188 134 159 134 C130 135 107 112 107 83 C106 55 129 33 158 32Z" />
        <path d="M158 32 C140 50 136 112 159 134 M158 32 C177 50 182 112 159 134" />
        <path d="M108 82 C140 87 178 87 210 81" />
        <path d="M116 58 C144 63 174 62 202 57 M117 108 C146 104 176 105 203 109" />
        <InkPaper d="M214 20 C204 20 197 27 197 36 C197 47 214 60 214 60 C214 60 230 47 230 36 C230 27 224 20 214 20Z" />
        <circle cx="214" cy="35" r="5" />
        <InkPaper d="M96 102 C107 101 115 110 115 120 C115 131 107 138 96 138 C85 139 77 131 77 120 C77 110 85 102 96 102Z" />
        <path d="M96 110 V120 L103 124" />
        <path d="M240 70 L252 66 M242 86 L254 89 M64 46 L73 54 M60 62 L70 64" />
      </g>
    </PrefsInkScene>
  )
}
