import type { ComponentProps } from "react"

import { DataPencil } from "./data-pencil-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file e871c517 · MIT License · https://authui.pro/license

const PAD =
  "M30 18.5c18-.6 40-.4 58 .3 1.6.1 2.4 1 2.4 2.6.4 21 .3 45-.2 66 0 1.5-1 2.4-2.5 2.4-19 .4-39 .5-57.6-.1-1.5 0-2.3-1-2.3-2.5-.4-21-.3-45 .2-66.4 0-1.4.8-2.3 2-2.3Z"
const PENCIL = "M70 92.5 116 37c2-2.3 5-2.6 7.4-.6s2.7 5 .8 7.3L78.5 99l-10.2 3.3Z"
const SPARK =
  "M120 10c.6 6.4 3.6 9.3 10 10-6.4.7-9.4 3.6-10 10-.6-6.4-3.6-9.3-10-10 6.4-.7 9.4-3.6 10-10Z"

/** A pencil sketch of a spiral notepad with written lines, a pencil across it and an AI spark. */
export function NotepadSparkPencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <DataPencil
        width={148}
        height={104}
        viewBox="0 0 148 104"
        className="block text-[#3b3b3b] dark:text-[#cfcfcf]"
      >
        <path d={PAD} />
        <path d="M31 20c17-.4 38-.2 56 .5" strokeOpacity={0.45} />
        <path d="M38 13.5v10M50 13.2v10.4M62 13.4v10M74 13.6v10" strokeOpacity={0.8} />
        <path
          d="M38 36c12-.5 26-.4 40 .2M38 47c9-.3 18-.2 28 .1M38 58c13-.4 27-.3 42 .3M38 69c7-.2 14-.2 21 0"
          strokeOpacity={0.7}
        />
        <path d={PENCIL} />
        <path d="M112.5 41.3l9.2 7.7M71 93.2l7 6" strokeOpacity={0.6} />
        <path d={SPARK} />
        <path d="M120 10.5c.5 6 3.3 9 9.4 9.6" strokeOpacity={0.4} />
        <path
          d="M18 78c.3 3 1.8 4.4 4.8 4.8-3 .4-4.5 1.8-4.8 4.8-.3-3-1.8-4.4-4.8-4.8 3-.4 4.5-1.8 4.8-4.8Z"
          strokeOpacity={0.7}
        />
        <g transform="translate(.9 .7)" strokeOpacity={0.6}>
          <path d={PAD} />
          <path d={PENCIL} />
          <path d={SPARK} />
        </g>
      </DataPencil>
    </SceneRoot>
  )
}
