import type { ComponentProps } from "react"

import { TeamsPencilScene } from "./teams-pencil-parts"

// Copyright (c) 2026 AuthUI · shared file eee61f3b · MIT License · https://authui.pro/license

/** A pencil signpost with two boards: one points to the account you're in, the other to a dashed account beside it. */
export function AccountSignpostPencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsPencilScene
      viewBox="0 0 200 116"
      width={240}
      height={139}
      className={className}
      {...props}
    >
      <path
        d="M97.6 110 C98 90 97.4 60 97.8 26.4 M104.4 110 C104 88 104.6 58 104.2 26.2 M97.8 26.4 C100 25.6 102 25.8 104.2 26.2"
        strokeOpacity={0.65}
      />
      <path d="M99.6 106 C99.8 86 99.4 60 99.8 32" strokeOpacity={0.2} strokeWidth={1} />
      <path
        d="M104.4 32.4 C118 32 132 32.6 145.4 32.2 L155.6 41.6 L145.2 50.6 C132 50.9 118 50.4 104.4 50.8"
        strokeOpacity={0.7}
      />
      <path
        d="M97.6 57.6 C84 57.2 70 57.8 56.4 57.4 L46.4 66.4 L56.6 75.6 C70 75.2 84 75.8 97.6 75.4"
        strokeOpacity={0.7}
      />
      <path
        d="M112 41.6 C122 41.2 132 41.8 140 41.4 M60 66.4 C70 66 80 66.6 90 66.2"
        strokeOpacity={0.3}
        strokeWidth={1.1}
      />
      <path d="M107 34 L113 48 M110 34 L118 48" strokeOpacity={0.12} strokeWidth={1} />
      <circle cx={101} cy={41.4} r={1.3} strokeOpacity={0.6} />
      <circle cx={101} cy={66.4} r={1.3} strokeOpacity={0.6} />
      <path
        d="M172 70.6 C176.4 70.4 179.6 73.8 179.4 78 C179.6 82.4 176 85.6 172 85.4 C167.6 85.6 164.4 82 164.6 78 C164.4 73.8 167.8 70.4 172 70.6"
        strokeOpacity={0.7}
      />
      <path
        d="M160.4 104 C161 95.6 165.6 90.6 172 90.4 C178.6 90.6 183.2 95.4 183.6 104"
        strokeOpacity={0.7}
      />
      <path
        d="M30 70.6 C34.4 70.4 37.6 73.8 37.4 78 C37.6 82.4 34 85.6 30 85.4 C25.6 85.6 22.4 82 22.6 78 C22.4 73.8 25.8 70.4 30 70.6"
        strokeOpacity={0.4}
        strokeDasharray="3 3"
      />
      <path
        d="M18.4 104 C19 95.6 23.6 90.6 30 90.4 C36.6 90.6 41.2 95.4 41.6 104"
        strokeOpacity={0.4}
        strokeDasharray="3 3"
      />
      <path d="M10 110.2 C60 109.4 130 110.8 192 109.8" strokeOpacity={0.55} />
      <path
        d="M88 110 l-3 -5 M92 110 l1 -6 M110 110 l-2 -5 M114 110 l2 -6"
        strokeOpacity={0.35}
        strokeWidth={1}
      />
    </TeamsPencilScene>
  )
}
