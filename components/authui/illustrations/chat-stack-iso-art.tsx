import type { ComponentProps } from "react"

import { AssistantArtScene } from "./ai-assistant-parts"

// Copyright (c) 2026 AuthUI · shared file 628877d4 · MIT License · https://authui.pro/license

/** Faces: a grey slab, periwinkle chat cards, an orange dot; light and dark. */
const F = {
  st: "fill-[#f2f3f7] dark:fill-[#2a2d35]",
  sl: "fill-[#dfe1e8] dark:fill-[#1d1f25]",
  sr: "fill-[#cfd2db] dark:fill-[#34373f]",
  ct: "fill-[#eef0fe] dark:fill-[#333a60]",
  cl: "fill-[#c7cefa] dark:fill-[#434b80]",
  cr: "fill-[#a9b4f5] dark:fill-[#56609e]",
  ln: "fill-[#a9b4f5] dark:fill-[#7b85cc]",
  or: "fill-[#f0a35a] dark:fill-[#e0924a]",
  sh: "fill-[#3c468c]/10 dark:fill-black/30",
} as const

function Face({ tone, points }: { tone: keyof typeof F; points: string }) {
  return (
    <polygon
      points={points}
      strokeLinejoin="round"
      className={`${F[tone]} stroke-[#b6bfe9] dark:stroke-[#5a62a0]`}
    />
  )
}

const ISO = "matrix(0.866 0.5 -0.866 0.5 120"

/** Isometric: two chat cards with text lines lying on a grey slab, one with an orange dot, sparks above. */
export function ChatStackIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AssistantArtScene
      box={[18, 16, 222, 158]}
      width={238}
      height={169}
      className={className}
      {...props}
    >
      <Face tone="sl" points="24.7,107.0 137.3,172.0 137.3,164.0 24.7,99.0" />
      <Face tone="sr" points="232.6,117.0 137.3,172.0 137.3,164.0 232.6,109.0" />
      <Face tone="st" points="120.0,44.0 232.6,109.0 137.3,164.0 24.7,99.0" />
      <g transform={`${ISO} 44)`}>
        <rect x="44" y="16" width="64" height="44" rx="6" className={F.sh} />
      </g>
      <Face tone="cl" points="50.7,100.0 106.1,132.0 106.1,125.0 50.7,93.0" />
      <Face tone="cr" points="144.2,110.0 106.1,132.0 106.1,125.0 144.2,103.0" />
      <Face tone="ct" points="88.8,71.0 144.2,103.0 106.1,125.0 50.7,93.0" />
      <g transform={`${ISO} 37)`}>
        <rect x="26" y="62" width="36" height="5" rx="2.5" className={F.ln} />
        <rect x="26" y="74" width="24" height="5" rx="2.5" className={F.ln} />
      </g>
      <Face tone="cl" points="106.1,70.0 161.6,102.0 161.6,95.0 106.1,63.0" />
      <Face tone="cr" points="199.7,80.0 161.6,102.0 161.6,95.0 199.7,73.0" />
      <Face tone="ct" points="144.2,41.0 199.7,73.0 161.6,95.0 106.1,63.0" />
      <g transform={`${ISO} 11)`}>
        <rect x="54" y="26" width="40" height="5" rx="2.5" className={F.ln} />
        <rect x="54" y="38" width="28" height="5" rx="2.5" className={F.ln} />
        <circle cx="96" cy="50" r="4" className={F.or} />
      </g>
      <path d="M222 20Q222 34 236 34 222 34 222 48 222 34 208 34 222 34 222 20Z" className={F.or} />
      <path d="M76 36Q76 42 82 42 76 42 76 48 76 42 70 42 76 42 76 36Z" className={F.ln} />
    </AssistantArtScene>
  )
}
