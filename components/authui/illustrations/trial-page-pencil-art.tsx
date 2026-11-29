import type { ComponentProps } from "react"

import { DataPencil } from "./data-pencil-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 5b8cec0a · MIT License · https://authui.pro/license

/** Pencil: a calendar page with a graphite 14 on it and a small hourglass beside it. */
export function TrialPagePencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <DataPencil
        width={264}
        height={156}
        viewBox="0 0 220 130"
        className="block text-[#3b3b3b] dark:text-[#cfcfcf]"
      >
        <path
          d="M72.4 30.6 C72 56 72.6 84 72.2 106.4 Q72.4 110 76 109.8 C96 110.2 124 109.6 143.6 110 Q147 110 146.8 106.4 C147.2 84 146.6 56 147 30.4 Q146.8 27 143.4 27.2 C124 26.8 96 27.4 76 27 Q72.6 27.2 72.4 30.6 Z"
          strokeOpacity={0.7}
        />
        <path d="M74.4 33 C74.2 60 74.6 86 74.4 104" strokeOpacity={0.22} />
        <path d="M73 44.4 C96 44 124 44.6 146.4 44.2" strokeOpacity={0.5} />
        <path
          d="M80 41 L83.6 31 M88 41 L91.6 31 M104 41 L107.6 31 M112 41 L115.6 31 M136 41 L139.6 31"
          strokeOpacity={0.2}
        />
        <path
          d="M88.6 19.6 C88.4 24 88.8 29 88.6 33.4 M130.4 19.4 C130.6 24 130.2 29 130.4 33.6"
          strokeOpacity={0.75}
        />
        <path d="M132.6 109.6 C137 104 141.6 100.6 146.8 98.6" strokeOpacity={0.4} />
        <path
          d="M160.4 66.4 C167 66 174 66.6 181.2 66.2 M160.6 109.6 C167 110 174 109.4 181 109.8"
          strokeOpacity={0.65}
        />
        <path
          d="M163.6 67.6 C163.4 78 167.4 83 170.8 87.4 C167.2 91.6 163.4 97 163.8 108.4 M178.2 67.8 C178.4 78 174.4 83 170.8 87.4 C174.4 91.6 178 97 177.6 108.4"
          strokeOpacity={0.6}
        />
        <path d="M166.4 74.6 C169.4 75.4 172.6 75.4 175.6 74.4" strokeOpacity={0.4} />
        <path d="M170.8 89 L170.8 101" strokeOpacity={0.35} strokeDasharray="2 3" />
        <path d="M165.4 108 C167.6 102 174 102 176.4 108" strokeOpacity={0.5} />
        <path
          d="M190 58 L196 52 M192.6 68 L200.6 66.4 M54 70 C58 68.6 62 68.8 64 70"
          strokeOpacity={0.4}
        />
        <text
          x="109.6"
          y="90"
          textAnchor="middle"
          stroke="none"
          fill="currentColor"
          fillOpacity={0.85}
          className="text-[34px] font-semibold"
        >
          14
        </text>
      </DataPencil>
    </SceneRoot>
  )
}
