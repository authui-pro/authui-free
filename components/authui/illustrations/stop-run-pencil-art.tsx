import type { ComponentProps } from "react"

import { DataPencil } from "./data-pencil-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 9f8a0d18 · MIT License · https://authui.pro/license

/** A pencil sketch of three ticked steps and a dashed one, a stop sign standing over the last. */
export function StopRunPencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <DataPencil
        width={200}
        height={128}
        viewBox="0 0 200 128"
        className="block text-[#3b3b3b] dark:text-[#cfcfcf]"
      >
        <g strokeWidth={1.6}>
          <path d="M8 104C60 103 130 105 192 103" opacity={0.4} />
          <rect x="10" y="66" width="30" height="30" rx="5" />
          <path d="M17 81l5 5 10-10" />
          <rect x="52" y="66" width="30" height="30" rx="5" />
          <path d="M59 81l5 5 10-10" />
          <rect x="94" y="66" width="30" height="30" rx="5" />
          <path d="M101 81l5 5 10-10" />
          <path d="M40 81h12M82 81h12M124 81h12" opacity={0.5} />
          <rect x="136" y="66" width="30" height="30" rx="5" strokeDasharray="4 4" opacity={0.55} />
          <path
            d="M144 26L158 25.6L168 35.6L167.6 50L158 59.6L143.6 60L133.6 50L134 36Z"
            strokeWidth={2.2}
          />
          <path
            d="M146 31L156 30.8L163 37.8L162.8 48L156 54.8L145.8 55L138.8 48L139 38Z"
            opacity={0.4}
          />
          <rect x="144" y="36" width="14" height="14" rx="2" strokeWidth={2.2} />
          <path d="M151 60V66" strokeWidth={2.2} />
          <path d="M176 22l6-4M180 34l8 0M126 22l-5-4" />
        </g>
      </DataPencil>
    </SceneRoot>
  )
}
