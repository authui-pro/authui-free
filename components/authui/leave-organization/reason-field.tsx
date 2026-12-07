import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Copyright (c) 2026 AuthUI · shared file a2ae1f75 · MIT License · https://authui.pro/license

/** "Why are you leaving? (optional)": a select of `reasons`; "" = none picked. */
export function ReasonField({
  id,
  reasons,
  value,
  onChange,
  disabled = false,
}: {
  id: string
  reasons: readonly string[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        Why are you leaving? <span className="text-muted-foreground font-normal">(optional)</span>
      </label>
      <Select
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (typeof next === "string") onChange(next)
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Choose a reason">{value || "Choose a reason"}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {reasons.map((reason) => (
            <SelectItem key={reason} value={reason}>
              {reason}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
