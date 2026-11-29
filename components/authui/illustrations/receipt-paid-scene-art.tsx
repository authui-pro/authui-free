import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { MONO, RAISED, SURFACE } from "./product-art-parts"
import { Glow, Glyph, SceneRoot, SHEEN } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 3c768006 · MIT License · https://authui.pro/license

/** The receipt's torn bottom edge: a zigzag mask 12px wide. */
const TORN =
  "[mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/12px_100%]"
/** A hairline and a soft shadow that follow the torn edge (a box-shadow would stay square). */
const PAPER_SHADOW =
  "[filter:drop-shadow(0_0_1px_color-mix(in_oklab,var(--foreground)_35%,transparent))_drop-shadow(0_14px_16px_rgb(0_0_0/0.16))]"

/** A skeleton line of the drawing. */
function Bar({ className }: { className?: string }) {
  return <i className={cn("bg-muted block h-1.5 rounded-full", className)} />
}

/** A product window with a Team badge behind a torn-edge receipt and a green check: it's paid. */
export function ReceiptPaidSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[176px] w-[300px]">
        <Glow hue="green" className="top-1/2 left-1/2 h-[170px] w-60 -translate-1/2" />
        <div
          className={cn(
            "absolute top-[22px] left-[22px] h-28 w-[150px] overflow-hidden rounded-xl",
            RAISED,
          )}
        >
          <div className="bg-muted flex h-6 items-center gap-1 border-b px-2">
            <i className="bg-foreground/18 size-1.5 rounded-full" />
            <i className="bg-foreground/18 size-1.5 rounded-full" />
            <i className="bg-foreground/18 size-1.5 rounded-full" />
            <span className="ml-2 rounded-[5px] bg-blue-600 px-1.5 leading-4 font-semibold text-white dark:bg-blue-500">
              Team
            </span>
          </div>
          <div className="grid h-[calc(100%-24px)] grid-cols-[34px_1fr]">
            <div className="grid content-start gap-1.5 border-r px-1.5 py-2">
              <Bar className="h-[5px]" />
              <Bar className="h-[5px]" />
              <Bar className="h-[5px]" />
            </div>
            <div className="grid content-start gap-[7px] p-2.5">
              <Bar className="h-[5px] w-4/5" />
              <Bar className="h-[5px] w-[55%]" />
              <span className="mt-1 size-[30px] rounded-lg bg-blue-500/18 ring-[1.5px] ring-blue-500/45 ring-inset" />
            </div>
          </div>
        </div>
        <div className={cn("absolute top-1.5 left-32 h-[158px] w-[124px]", PAPER_SHADOW)}>
          <div
            className={cn(
              "grid size-full content-start gap-2 px-3.5 pt-3.5 pb-[22px]",
              SURFACE,
              TORN,
            )}
          >
            <span className="bg-foreground text-background grid size-[22px] place-items-center rounded-md">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3.5"
              >
                <rect x="3" y="3" width="26" height="26" rx="7.5" strokeWidth="2.4" />
                <path d="M11 21 L16 10.5 L21 21" strokeWidth="2.6" />
              </svg>
            </span>
            <Bar className="w-[70%]" />
            <Bar className="w-[45%]" />
            <span className="border-border my-0.5 border-t-[1.5px] border-dashed" />
            <Bar className="w-[85%]" />
            <Bar className="w-[60%]" />
            <span className="border-border my-0.5 border-t-[1.5px] border-dashed" />
            <b className={cn("text-[13px] font-bold", MONO)}>$178.50</b>
          </div>
        </div>
        <span className="absolute top-[108px] left-[226px] grid size-14 place-items-center overflow-hidden rounded-full bg-linear-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_0_0_6px_var(--card),0_14px_24px_-8px_rgb(5_150_105/0.5)]">
          <span className={SHEEN} />
          <Glyph className="relative size-[26px]" strokeWidth={3}>
            <path d="M20 6 9 17l-5-5" />
          </Glyph>
        </span>
      </div>
    </SceneRoot>
  )
}
