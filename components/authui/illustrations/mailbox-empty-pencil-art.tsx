import type { ComponentProps } from "react"

import { TeamsPencilScene } from "./teams-pencil-parts"

// Copyright (c) 2026 AuthUI · shared file c4b68aba · MIT License · https://authui.pro/license

/** A pencil mailbox with its flag down and a dashed letter that hasn't come. */
export function MailboxEmptyPencilArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsPencilScene
      viewBox="0 0 200 116"
      width={240}
      height={139}
      className={className}
      {...props}
    >
      <path
        d="M20 30.4 C31 30 42 30.6 54.6 30.2 C54.8 37 54.4 44 54.8 51.6 C43 51.9 31 51.4 20.2 51.8 C20.4 44 19.8 37 20 30.4"
        strokeOpacity={0.35}
        strokeDasharray="3 3"
      />
      <path
        d="M21 31 C29 37 34 41 37.4 43 C41 41 47 36 54 31"
        strokeOpacity={0.3}
        strokeDasharray="3 3"
      />
      <path
        d="M96.4 112 C96.8 100 96.2 88 96.6 74.6 M104.2 112 C103.8 100 104.4 88 104 74.4"
        strokeOpacity={0.65}
      />
      <path d="M98 110 C98.4 98 98 88 98.2 78" strokeOpacity={0.2} strokeWidth={1} />
      <path
        d="M84 74.4 C84.4 62 83.8 52 84.2 44 C84.6 33 92 27.4 102 27.6 C116 27.8 128 27.2 140 27.8 C150 28 156.4 35 156.2 45 C156 55 156.4 65 156 74.6 C132 75 108 74.4 84 74.4"
        strokeOpacity={0.65}
      />
      <path
        d="M62.4 74.8 C62 64 62.6 54 62.2 46 C62.4 35 69 28.6 73.6 28.4 C79 28.6 85.6 35 85.4 46 C85.6 56 85 66 85.4 74.6 C78 74.9 70 74.5 62.4 74.8"
        strokeOpacity={0.7}
      />
      <path
        d="M66.4 72 C66 63 66.6 55 66.2 47.6 C66.6 38 70 32.6 73.8 32.4 C77.6 32.8 81.4 38 81.2 47.4 C81.4 56 80.8 64 81.2 72"
        strokeOpacity={0.45}
      />
      <path
        d="M68 70 L79.6 58.4 M68.2 62 L79.4 50.8 M69 54 L78.6 44.4 M70.6 45.6 L76.6 39.6"
        strokeOpacity={0.18}
        strokeWidth={1}
      />
      <path
        d="M62.6 74.6 C56 80 50.4 84 44.6 88.4 C50 88.8 57 88.2 62.8 88.6 C69 84.6 76 80 84.6 75"
        strokeOpacity={0.55}
      />
      <path
        d="M140.4 52 C140.6 58 140.2 64 140.6 70.6 M140.6 70.6 C145 70.4 150 70.8 154.4 70.4 C154.8 74.6 154.2 78 154.6 82 C150 82.2 145 81.8 140.6 82.2"
        strokeOpacity={0.6}
      />
      <path
        d="M100 40 C112 39.6 124 40.2 136 39.8 M100 46 C108 45.8 116 46.2 124 45.9"
        strokeOpacity={0.22}
        strokeWidth={1}
      />
      <path d="M30 112.2 C70 111.4 120 112.8 176 111.8" strokeOpacity={0.55} />
      <path
        d="M44 112 l-3 -5 M48 112 l1 -6 M150 112 l-2 -5 M155 112 l2 -6 M160 112 l-1 -4"
        strokeOpacity={0.35}
        strokeWidth={1}
      />
      <path
        d="M168 40 C171 36 175 34 179 34 M170 48 C175 47 179 47.4 183 48"
        strokeOpacity={0.3}
        strokeWidth={1.1}
      />
    </TeamsPencilScene>
  )
}
