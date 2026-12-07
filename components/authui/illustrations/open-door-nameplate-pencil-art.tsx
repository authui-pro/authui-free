import type { ComponentProps } from "react"

import { TeamsPencilScene } from "./teams-pencil-parts"

// Copyright (c) 2026 AuthUI · shared file c1742cc0 · MIT License · https://authui.pro/license

/** A pencil door left open, its nameplate gone dashed, an arrow pointing out. */
export function OpenDoorNameplatePencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsPencilScene
      viewBox="0 0 240 140"
      width={240}
      height={140}
      className={className}
      {...props}
    >
      <path
        d="M84.6 124.4 L84.2 26.6 Q84.4 20.2 90.8 20.4 L146.4 20 Q152.6 20.4 152.4 26.8 L152.8 124.2"
        strokeOpacity={0.65}
      />
      <path d="M87 122 L86.8 30" strokeOpacity={0.25} />
      <path d="M91.2 122.6 L91 27.6 L146.2 27.4 L146.6 122.4" strokeOpacity={0.4} />
      <path
        d="M146.4 27.6 L178.6 18.2 Q181.4 17.6 181.2 20.6 L181.6 131.4 Q181.4 134 178.8 133.2 L146.8 122.6"
        strokeOpacity={0.7}
      />
      <path d="M149.6 31 L177.4 22.8" strokeOpacity={0.25} />
      <path
        d="M152.6 40.4 L172 34.8 M152.8 120 L172.4 125.2"
        strokeWidth={1}
        strokeOpacity={0.22}
      />
      <path
        d="M155 60 L159 62 M155 70 L159 72 M155 80 L159 82 M155 90 L159 92 M155 100 L159 102"
        strokeWidth={1}
        strokeOpacity={0.22}
      />
      <path
        d="M170.4 76.4 Q172.8 75.6 172.6 78.2 Q172.4 80.6 170.2 80.2"
        strokeWidth={1.8}
        strokeOpacity={0.7}
      />
      <path
        d="M104.4 50.6 L133.8 50.2 Q136 50.4 136.2 52.6 L136 62.4 Q135.8 64.6 133.6 64.4 L104.6 64.8 Q102.4 64.6 102.6 62.4 L102.4 52.8"
        strokeDasharray="3 4"
        strokeOpacity={0.38}
      />
      <path d="M30.6 124.6 Q120 122.8 214.4 124.8" strokeOpacity={0.55} />
      <path d="M40 126.6 Q100 125.6 150 126.8" strokeOpacity={0.25} />
      <path
        d="M192.4 78.6 L222.6 78.2 M213.4 70.6 L222.8 78.4 L213.8 86.2"
        strokeWidth={1.8}
        strokeOpacity={0.7}
      />
      <path
        d="M196 92 L212 91.6 M60 40 L66 46 M54 56 L62 57"
        strokeWidth={1.1}
        strokeOpacity={0.32}
      />
    </TeamsPencilScene>
  )
}
