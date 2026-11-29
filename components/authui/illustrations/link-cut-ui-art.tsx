import type { ComponentProps } from "react"

import { AssistantArtScene } from "./ai-assistant-parts"

// Copyright (c) 2026 AuthUI · shared file c097b811 · MIT License · https://authui.pro/license

const EDGE = "fill-card stroke-foreground/18"

/** Two rows: a live share link with a green pill above, the same link cut in red below. */
export function LinkCutUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AssistantArtScene
      box={[0, 4, 200, 120]}
      width={240}
      height={144}
      className={className}
      {...props}
    >
      <rect x="4" y="8" width="192" height="40" rx="10" className="fill-background" />
      <rect x="4" y="8" width="192" height="40" rx="10" strokeWidth={1} className={EDGE} />
      <rect x="16" y="18" width="20" height="20" rx="6" className="fill-muted" />
      <path
        d="M22 31l8-8M21 26l-1.5 1.5a3.5 3.5 0 0 0 5 5L26 31M31 25l1.5-1.5a3.5 3.5 0 0 0-5-5L26 20"
        strokeWidth="2"
        className="stroke-muted-foreground"
      />
      <rect x="46" y="25" width="86" height="6" rx="3" className="fill-muted-foreground/50" />
      <rect x="146" y="20" width="40" height="16" rx="8" className="fill-emerald-500/15" />
      <rect
        x="154"
        y="26"
        width="24"
        height="4"
        rx="2"
        className="fill-emerald-800 dark:fill-emerald-400"
      />
      <path
        d="M100 52v12"
        strokeWidth="2"
        strokeDasharray="3 3"
        className="stroke-muted-foreground"
      />
      <rect x="24" y="70" width="152" height="50" rx="12" className="fill-background" />
      <rect x="24" y="70" width="152" height="50" rx="12" strokeWidth={1} className={EDGE} />
      <circle cx="52" cy="95" r="13" className="fill-red-500/12 dark:fill-red-500/18" />
      <path
        d="M46 101l12-12M44 92l-1.5 1.5a4 4 0 0 0 5.5 5.5L49.5 97.5M56 98l1.5-1.5a4 4 0 0 0-5.5-5.5L50.5 92.5"
        strokeWidth="2.4"
        className="stroke-red-700 dark:stroke-red-400"
      />
      <rect x="76" y="86" width="72" height="7" rx="3.5" className="fill-foreground/75" />
      <rect x="76" y="99" width="48" height="6" rx="3" className="fill-muted-foreground/50" />
    </AssistantArtScene>
  )
}
