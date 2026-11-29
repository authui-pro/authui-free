import { XIcon, CircleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { billingErrorMessage } from "../billing-kit/billing-error"
import type { PromoError } from "./promo-types"

// Copyright (c) 2026 AuthUI · promo-redeem-dialog 1.0.0 · MIT License · https://authui.pro/license

/** How a look-alike character is read out: "zero", "O". */
const NAMES: Record<string, string> = { "0": "zero", "1": "one", "5": "five", "8": "eight" }
const say = (char: string) => NAMES[char] ?? char

/** "Did you mean LAUNCH20? (zero, not O)", the character that differs underlined. */
export function Suggestion({ typed, suggestion }: { typed: string; suggestion: string }) {
  const at = [...suggestion].findIndex((char, index) => char !== typed[index])
  if (at < 0) return <>Did you mean {suggestion}?</>
  return (
    <>
      Did you mean {suggestion.slice(0, at)}
      <span className="underline decoration-2 underline-offset-2">{suggestion[at]}</span>
      {suggestion.slice(at + 1)}?{typed[at] && ` (${say(suggestion[at]!)}, not ${say(typed[at])})`}
    </>
  )
}

/** The code field with Apply, a clear button and the error under it. */
export function PromoField({
  id,
  code,
  onCodeChange,
  onApply,
  pending,
  error,
  detailed,
  warn = false,
}: {
  id: string
  code: string
  onCodeChange: (code: string) => void
  onApply: () => void
  pending: boolean
  error: PromoError | null
  /** Show the full message and the "Did you mean" hint (off: one short line). */
  detailed: boolean
  /** The error is shown elsewhere as a warning (a period switch): no red field. */
  warn?: boolean
}) {
  const invalid = error !== null && !warn
  return (
    <div className="grid gap-1.5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            id={id}
            aria-label="Promo code"
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `${id}-error` : undefined}
            value={code}
            disabled={pending}
            placeholder="Enter a code"
            onChange={(event) => onCodeChange(event.target.value.toUpperCase())}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return
              event.preventDefault()
              onApply()
            }}
            className="pr-9 font-mono uppercase"
          />
          {code && (
            <button
              type="button"
              aria-label="Clear the code"
              onClick={() => onCodeChange("")}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 [&_svg]:size-4"
            >
              <XIcon />
            </button>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={pending || !code.trim()}
          onClick={onApply}
        >
          Apply
        </Button>
      </div>
      {invalid && (
        <p id={`${id}-error`} className="text-destructive flex items-start gap-1.5 text-xs">
          <CircleAlertIcon className="mt-px size-3.5 flex-none" />
          <span>
            {!detailed ? (
              "This code isn't valid."
            ) : error.suggestion ? (
              <Suggestion typed={code} suggestion={error.suggestion} />
            ) : (
              billingErrorMessage(error)
            )}
          </span>
        </p>
      )}
    </div>
  )
}
