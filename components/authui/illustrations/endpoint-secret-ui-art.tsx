import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { MONO, RAISED } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 10a3437b · MIT License · https://authui.pro/license

/**
 * UI fragments: a new endpoint row marked Active, and a dark whsec_ chip with a check tucked
 * under it, tilted: the endpoint is added and its signing secret copied.
 */
export function EndpointSecretUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[150px] w-[320px]">
        <div
          className={cn(
            "absolute top-3.5 left-8 grid h-[78px] w-64 grid-cols-[32px_1fr] content-start gap-x-3 gap-y-2.5 rounded-[14px] px-4 pt-4",
            RAISED,
          )}
        >
          <span className="bg-muted text-foreground row-span-2 grid size-8 place-items-center rounded-lg">
            <Glyph className="size-5" strokeWidth={1.6}>
              <path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2" />
              <path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06" />
              <path d="m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8" />
            </Glyph>
          </span>
          <span className={cn("leading-4 font-medium", MONO)}>hooks.example.com</span>
          <span className="inline-flex h-5 items-center gap-1.5 justify-self-start rounded-full bg-emerald-500/14 px-2 leading-none font-semibold text-emerald-700 dark:text-emerald-400">
            <i className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            Active
          </span>
          <i className="bg-muted absolute inset-x-4 bottom-1.5 block h-1.5 rounded-full" />
        </div>
        <div className="absolute top-[92px] left-[74px] flex h-11 w-[196px] -rotate-3 items-center gap-2 rounded-[10px] bg-zinc-900 px-3.5 text-zinc-100 shadow-[0_8px_14px_rgb(20_22_26/0.18)] ring-1 ring-white/10 dark:bg-zinc-800 dark:ring-white/15">
          <Glyph className="size-4 text-amber-400" strokeWidth={2}>
            <path d="M2.59 18.41A2 2 0 0 0 2 19.83V22a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.17a2 2 0 0 0 1.42-.59l.81-.81a6.5 6.5 0 1 0-4-4z" />
          </Glyph>
          <span className={cn("flex-1 font-medium", MONO)}>whsec_…Jq8w</span>
          <span className="grid h-5 w-[42px] place-items-center rounded-md bg-white/12">
            <Glyph className="size-3.5 text-emerald-400" strokeWidth={2.6}>
              <path d="M20 6 9 17l-5-5" />
            </Glyph>
          </span>
        </div>
      </div>
    </SceneRoot>
  )
}
