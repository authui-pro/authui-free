import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 13a9f0fd · MIT License · https://authui.pro/license

/** The card every auth step sits in: 384px wide, 24px padding (32px from `sm`). */
export function AuthCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "bg-card text-card-foreground w-full max-w-sm rounded-xl border p-6 shadow-sm sm:p-8",
        className,
      )}
    >
      {children}
    </div>
  )
}

/**
 * A step's header: its picture (or logo, or icon), the title and one or two sentences. Centered;
 * `align="start"` for split layouts and dialogs.
 */
export function StepHeader({
  art,
  title,
  children,
  align = "center",
}: {
  art?: ReactNode
  title: ReactNode
  children?: ReactNode
  align?: "center" | "start"
}) {
  return (
    <header
      className={cn(
        "grid gap-1.5",
        align === "center" ? "justify-items-center text-center" : "justify-items-start text-left",
      )}
    >
      {art && <div className={cn("mb-2", align === "center" && "w-full")}>{art}</div>}
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      {children && <p className="text-muted-foreground text-sm text-balance">{children}</p>}
    </header>
  )
}

/** "Didn't get it? Resend code", counting down while the cooldown runs. */
export function ResendLine({
  left,
  onResend,
  label = "Resend code",
  prompt = "Didn't get it?",
}: {
  /** Seconds before resending works again (0 = now). */
  left: number
  onResend: () => void
  label?: string
  prompt?: string
}) {
  return (
    <p className="text-muted-foreground flex justify-center gap-1 text-sm">
      <span>{prompt}</span>
      {left > 0 ? (
        <span aria-live="polite">Resend in {String(left)}s</span>
      ) : (
        <button
          type="button"
          onClick={onResend}
          className="text-foreground underline underline-offset-4"
        >
          {label}
        </button>
      )}
    </p>
  )
}
