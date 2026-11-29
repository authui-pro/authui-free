import type { ComponentProps } from "react"

import { DataPencil } from "./data-pencil-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file cb745dd9 · MIT License · https://authui.pro/license

/** A pencil sketch of a chat bubble with a channel hash and a few lines, a ticked flag planted beside it. */
export function PostedFlagPencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <DataPencil
        width={200}
        height={128}
        viewBox="0 0 200 128"
        className="block text-[#3b3b3b] dark:text-[#cfcfcf]"
      >
        <g strokeWidth={1.6}>
          <path d="M36 26C36 20 40 18 46 18L128 17.6C134 17.8 137 20 137 26L137.4 70C137 76 134 78 128 78.4L70 78L52 94L54 78L46 78C40 77.6 36.4 75 36.2 70Z" />
          <path d="M38 30C38 23 41 20.4 48 20" opacity={0.35} />
          <path d="M54 34L50 62M66 34L62 62M46 42H72M44 54H70" strokeWidth={2} />
          <path d="M84 40H120M84 50H114M84 60H104" opacity={0.55} />
          <path d="M160 108V34" strokeWidth={2} />
          <path d="M160 36C168 30 176 40 186 34V60C176 66 168 56 160 62" />
          <path d="M150 108h20" />
          <path d="M168 47l4 4 8-9" strokeWidth={2} />
          <path d="M146 18l3-5M186 18l5-3M192 30l6 0" />
          <path d="M20 108C70 106 120 109 190 107" opacity={0.25} />
        </g>
      </DataPencil>
    </SceneRoot>
  )
}
