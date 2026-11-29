import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { AI_FILL, AI_ISO_EDGE, AI_ISO_PAPER, AiFace, AiScene } from "./ai-agents-a-parts"

// Copyright (c) 2026 AuthUI · shared file 5cc2dd99 · MIT License · https://authui.pro/license

/** The tower's right face as a stroke (lines printed on a page). */
const TOWER_STROKE = "stroke-[#9fb0f5] dark:stroke-[#232a4c]"

/** A page lying in the drawer: white paper, a hairline edge. */
function AiPaper({ points }: { points: string }) {
  return (
    <polygon
      points={points}
      strokeWidth="1"
      strokeLinejoin="round"
      className={cn(AI_ISO_PAPER, AI_ISO_EDGE)}
    />
  )
}

/**
 * Isometric: an open blue drawer on a grey slab with three pages standing in it, their orange
 * tabs up, a loose page and a small block beside it, a violet spark badge: the knowledge sources.
 */
export function KnowledgeDrawerIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <AiScene box={[28, 6, 184, 150]} className={className} {...props}>
      <AiFace tone="gt" points="120,64 204,106 120,148 36,106" />
      <AiFace tone="gl" points="36,106 120,148 120,154 36,112" />
      <AiFace tone="gr" points="120,148 204,106 204,112 120,154" />
      <AiFace tone="pr" points="120,42 160,62 120,82 80,62" />
      <AiFace tone="pl" points="84,62 120,44 156,62 120,80" />
      <AiPaper points="96,64 128,48 128,22 96,38" />
      <AiFace tone="at" points="105.6,31.2 115.2,26.4 115.2,21.4 105.6,26.2" />
      <AiPaper points="106,69 138,53 138,31 106,47" />
      <AiFace tone="al" points="122,39 131.6,34.2 131.6,29.2 122,34" />
      <AiPaper points="116,74 148,58 148,40 116,56" />
      <AiFace tone="ar" points="118,55 127.6,50.2 127.6,45.2 118,50" />
      <path d="M124 64L140 56M124 69L136 63" strokeWidth="2" className={TOWER_STROKE} />
      <AiFace tone="pl" points="80,62 120,82 120,118 80,98" />
      <AiFace tone="pr" points="120,82 160,62 160,98 120,118" />
      <path d="M92 84L108 92" strokeWidth="3" className="stroke-[#eef1ff] dark:stroke-[#3b4470]" />
      <AiFace tone="at" points="164,94 176,100 164,106 152,100" />
      <AiFace tone="al" points="152,100 164,106 164,118 152,112" />
      <AiFace tone="ar" points="164,106 176,100 176,112 164,118" />
      <AiPaper points="52,108 72,98 92,108 72,118" />
      <path d="M64 108L76 102M68 110L80 104" strokeWidth="2" className={TOWER_STROKE} />
      <circle cx="188" cy="30" r="16" className="fill-card stroke-border" />
      <path
        d="M188 20Q188 30 198 30Q188 30 188 40Q188 30 178 30Q188 30 188 20Z"
        className={AI_FILL}
      />
    </AiScene>
  )
}
