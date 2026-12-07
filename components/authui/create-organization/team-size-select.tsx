import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Copyright (c) 2026 AuthUI · shared file a9efdafb · MIT License · https://authui.pro/license

/** "Team size": a select of `sizes`; "" = none picked yet ("Choose…"). */
export function TeamSizeSelect({
  id,
  sizes,
  value,
  onChange,
  disabled = false,
}: {
  id: string
  sizes: readonly string[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        Team size
      </label>
      <Select
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (typeof next === "string") onChange(next)
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Choose…">{value || "Choose…"}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {sizes.map((size) => (
            <SelectItem key={size} value={size}>
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
