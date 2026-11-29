import type { ComponentProps } from "react"

import { AssistantArtScene } from "./ai-assistant-parts"

// Copyright (c) 2026 AuthUI · shared file 39b98df8 · MIT License · https://authui.pro/license

const EDGE = "fill-card stroke-foreground/18"

/** A sharing row with a padlock and its switch off, a "not shared" pill below it. */
export function PrivateAgainUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AssistantArtScene
      box={[6, 10, 188, 104]}
      width={226}
      height={125}
      className={className}
      {...props}
    >
      <rect x="10" y="14" width="180" height="44" rx="12" className="fill-background" />
      <rect x="10" y="14" width="180" height="44" rx="12" strokeWidth={1} className={EDGE} />
      <rect x="24" y="27" width="18" height="18" rx="5" className="fill-muted-foreground/25" />
      <rect x="28" y="34" width="10" height="8" rx="2" className="fill-muted-foreground" />
      <path d="M30 34v-2a3 3 0 0 1 6 0v2" strokeWidth="1.6" className="stroke-muted-foreground" />
      <rect x="52" y="27" width="70" height="6" rx="3" className="fill-foreground/75" />
      <rect x="52" y="39" width="48" height="5" rx="2.5" className="fill-muted-foreground/60" />
      <rect x="146" y="27" width="32" height="18" rx="9" className="fill-muted-foreground/60" />
      <circle cx="155" cy="36" r="6.5" className="fill-white" />
      <rect x="40" y="76" width="120" height="34" rx="17" className="fill-background" />
      <rect x="40" y="76" width="120" height="34" rx="17" strokeWidth={1} className={EDGE} />
      <circle cx="60" cy="93" r="8" className="fill-muted-foreground/25" />
      <path d="M56 93h8" strokeWidth="2.2" className="stroke-muted-foreground" />
      <rect x="76" y="90" width="68" height="6" rx="3" className="fill-muted-foreground/60" />
    </AssistantArtScene>
  )
}
