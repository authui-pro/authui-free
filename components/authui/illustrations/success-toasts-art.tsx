import type { ComponentProps } from "react"

import { CircleCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { ArtRoot, OK_TEXT, Pill } from "./product-art-parts"

// Copyright (c) 2026 AuthUI · shared file f3296636 · MIT License · https://authui.pro/license

/**
 * Signed up, as notifications: "Workspace ready" on top, then the steps before it (email
 * verified, account created), each older one fainter and a little off to the side.
 */
export function SuccessToastsArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <ArtRoot className={className} {...props}>
      <div className="grid justify-items-center gap-2">
        <Toast>Workspace ready</Toast>
        <Toast className="translate-x-[18px] opacity-85">Email verified</Toast>
        <Toast className="-translate-x-3.5 opacity-70">Account created</Toast>
      </div>
    </ArtRoot>
  )
}

function Toast({ className, children }: { className?: string; children: string }) {
  return (
    <Pill className={className}>
      <CircleCheckIcon className={cn("size-3.5 flex-none", OK_TEXT)} />
      {children}
    </Pill>
  )
}
