import type { ComponentProps } from "react"

import { AiPencil } from "./ai-models-a-parts"

// Copyright (c) 2026 AuthUI · shared file 00f06ad4 · MIT License · https://authui.pro/license

const NOTE =
  "M26 30c14-.6 30-.4 44 .3 1.4 0 2.2.9 2.2 2.3.3 18 .2 36-.2 54 0 1.3-.9 2.1-2.2 2.1-14 .3-29 .4-43.6 0-1.3 0-2-.9-2-2.2-.3-18-.2-36 .2-54.2 0-1.2.7-2 1.6-2.3Z"
const BALL =
  "M122 34c10-8 26-7 34 0 6 5 13 6 15 14 2 7-2 12 1 19 3 8-3 17-11 19-6 2-9 9-19 9-8 0-12 4-21 1-8-3-10-10-16-14-7-5-6-15-3-21 2-6-1-12 4-17 4-5 10-5 16-10Z"

/** A pencil sketch of a written note, an arrow, and the same note crumpled into a ball: changes thrown away. */
export function CrumpledNotePencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AiPencil box={[12, 14, 180, 115]} className={className} {...props}>
      <path d={NOTE} />
      <path d={BALL} />
      <path
        d="M124 42c8 6 16 6 22 14M114 62c10-1 18 4 26 2M140 64c4 8 2 14 8 20M126 76c4 6 2 12 8 16M150 46c4 6 10 8 16 8"
        strokeWidth={1.6}
        strokeOpacity={0.8}
      />
      <path
        d="M34 46c10-.4 20-.3 30 .2M34 58c7-.2 14-.2 20 0M34 70c9-.3 18-.2 26 .2"
        strokeOpacity={0.65}
      />
      <path d="M80 60c8-4 16-4 22-1M96 54l7 5-6 6" strokeOpacity={0.85} />
      <path d="M22 112c40 1.5 100 1.6 156-.4" strokeOpacity={0.5} />
      <path d="M170 26l6-6M176 40l8-2" strokeOpacity={0.6} />
      <g transform="translate(.9 .7)" opacity={0.6}>
        <path d={NOTE} />
        <path d={BALL} />
      </g>
    </AiPencil>
  )
}
