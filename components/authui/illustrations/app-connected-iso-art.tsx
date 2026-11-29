import type { ComponentProps } from "react"

import { AI_FILL, AI_ISO_CABLE, AiFace, AiScene, OK_STROKE } from "./ai-agents-a-parts"

// Copyright (c) 2026 AuthUI · shared file a608e5d3 · MIT License · https://authui.pro/license

/**
 * Isometric: two blue blocks on a grey slab joined by an orange link with a small cube on it, a
 * tick badge over the first and a violet spark over the second: an app is connected.
 */
export function AppConnectedIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AiScene box={[26, 22, 188, 120]} className={className} {...props}>
      <AiFace tone="gt" points="120,50 204,92 120,134 36,92" />
      <AiFace tone="gl" points="36,98 120,140 120,134 36,92" />
      <AiFace tone="gr" points="120,140 204,98 204,92 120,134" />
      <AiFace tone="pt" points="80,40 104,52 80,64 56,52" />
      <AiFace tone="pl" points="56,92 80,104 80,64 56,52" />
      <AiFace tone="pr" points="80,104 104,92 104,52 80,64" />
      <AiFace tone="pt" points="164,59 186,70 164,81 142,70" />
      <AiFace tone="pl" points="142,96 164,107 164,81 142,70" />
      <AiFace tone="pr" points="164,107 186,96 186,70 164,81" />
      <path d="M100 76L144 82" strokeWidth="5" className={AI_ISO_CABLE} />
      <AiFace tone="at" points="122,75 128,78 122,81 116,78" />
      <AiFace tone="al" points="116,84 122,87 122,81 116,78" />
      <AiFace tone="ar" points="122,87 128,84 128,78 122,81" />
      <ellipse
        cx="80"
        cy="52"
        rx="13"
        ry="6.5"
        opacity="0.5"
        className="fill-[#cdd1d9] dark:fill-[#23262e]"
      />
      <circle cx="80" cy="44" r="10" className="fill-card stroke-border" />
      <path d="M75 44l3.5 3.5 6.5-7" strokeWidth="2.4" className={OK_STROKE} />
      <path
        d="M164 58Q164 66 172 66Q164 66 164 74Q164 66 156 66Q164 66 164 58Z"
        className={AI_FILL}
      />
    </AiScene>
  )
}
