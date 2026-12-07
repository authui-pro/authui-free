import type { ComponentProps } from "react"

import { TeamsPencilScene } from "./teams-pencil-parts"

// Copyright (c) 2026 AuthUI · shared file aaac9407 · MIT License · https://authui.pro/license

/** A pencil badge with a dashed, empty portrait and a magnifier that found no one. */
export function MemberSearchBadgePencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsPencilScene
      viewBox="0 0 220 120"
      width={220}
      height={120}
      className={className}
      {...props}
    >
      <path
        d="M58.4 30.6 Q58.8 24.2 65.2 24.4 L139.6 23.8 Q146.2 24.1 146 30.8 L146.6 96.2 Q146.2 102.6 139.8 102.4 L65 102.8 Q58.6 102.4 58.8 96"
        strokeOpacity={0.65}
      />
      <path d="M60.6 33 L60.9 94" strokeOpacity={0.25} />
      <path
        d="M92.6 24 Q92.8 17.6 97.4 17.4 L108 17.6 Q112.6 17.8 112.4 24.2"
        strokeOpacity={0.6}
      />
      <path d="M96.8 31.2 L108.4 31" strokeOpacity={0.45} />
      <path
        d="M85.2 61.4 Q85 49.8 95.6 49.6 Q106.6 49.8 106.4 61 Q106.2 71.8 95.8 72.2 Q85.4 71.8 85.2 62"
        strokeDasharray="3 4"
        strokeOpacity={0.38}
      />
      <path
        d="M78.6 88.4 Q83 78.6 96 78.4 Q109.4 78.8 113.4 88.6"
        strokeDasharray="3 4"
        strokeOpacity={0.38}
      />
      <path
        d="M120.6 52.2 L136.8 52.4 M120.4 60.6 L132.2 60.4 M120.8 69 L135 69.2"
        strokeOpacity={0.35}
      />
      <path
        d="M150.2 48.6 Q150.6 32.4 166.4 32 Q182.8 32.6 182.6 48.4 Q182.2 64.8 166.2 65 Q150.8 64.6 150.4 49.4"
        strokeWidth={1.8}
        strokeOpacity={0.7}
      />
      <path d="M153.6 46 Q155.4 37 164.4 35.6" strokeOpacity={0.25} />
      <path d="M177.8 60.8 L196.6 80.4" strokeWidth={1.8} strokeOpacity={0.7} />
      <path d="M180.6 59 L198.8 78.2" strokeOpacity={0.25} />
      <path
        d="M159 41 L163 45 M163 41 L159 45 M170 52 L174 56 M174 52 L170 56"
        strokeWidth={1}
        strokeOpacity={0.22}
      />
      <path d="M24.4 106.2 Q100 104.8 200.6 106.6" strokeOpacity={0.3} />
      <path
        d="M33 14 L37 20 M28 24 L34 25 M188 18 L184 24"
        strokeWidth={1.1}
        strokeOpacity={0.32}
      />
    </TeamsPencilScene>
  )
}
