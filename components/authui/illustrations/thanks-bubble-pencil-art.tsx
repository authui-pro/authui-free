import type { ComponentProps } from "react"

import { DataPencil } from "./data-pencil-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 944ed4f9 · MIT License · https://authui.pro/license

/**
 * Pencil: a hand-drawn chat bubble with a bold check inside, hatching in its corner, sparkles and
 * a few motion dashes: thanks for the rating.
 */
export function ThanksBubblePencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <DataPencil
        width={160}
        height={112}
        viewBox="0 0 160 112"
        className="block text-[#3b3b3b] dark:text-[#cfcfcf]"
      >
        <path d="M30 18c22-4 66-5 88 0 8 2 11 7 11 16l-1 30c-1 8-5 12-13 12H66l-19 17 3-17H36c-8 0-12-4-12-12l1-33c0-8 2-12 5-13z" />
        <path d="M31 20.5c22-3 64-4 86 1M127 34l-1 29" strokeOpacity={0.4} />
        <path d="M30 70l12-12M30 62l6-6M36 74l10-10" strokeOpacity={0.35} />
        <path d="M54 48l12 11 25-26" strokeWidth={2.2} />
        <path d="M56 50l11 9.5 23-24" strokeOpacity={0.45} />
        <path d="M140 8 Q140 20 152 20 Q140 20 140 32 Q140 20 128 20 Q140 20 140 8z" />
        <path d="M141 10 Q141 20 150 20" strokeOpacity={0.4} />
        <path d="M10 50 Q10 56 16 56 Q10 56 10 62 Q10 56 4 56 Q10 56 10 50z" />
        <path d="M112 90c7 2 16 1 23-4M118 99c6 1 12 0 17-3" strokeOpacity={0.6} />
        <path d="M12 98h28M16 105h16" strokeOpacity={0.35} />
      </DataPencil>
    </SceneRoot>
  )
}
