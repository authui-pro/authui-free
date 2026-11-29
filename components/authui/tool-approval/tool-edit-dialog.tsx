"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { inputOf, type ToolRequest } from "./tool-request"

// Copyright (c) 2026 AuthUI · shared file 858201dd · MIT License · https://authui.pro/license

/**
 * “Edit `tool`”: the request's editable fields (text, text area, select), then “Save and
 * approve”, which calls `onSave` with every argument. An `AiError` keeps the dialog open.
 */
export function ToolEditDialog({
  request,
  open,
  onOpenChange,
  onSave,
  assistantName = "Assistant",
  defaultInput,
}: {
  request: ToolRequest
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (input: Record<string, string>) => AiResult
  assistantName?: string
  /** Edited values to start with (by field name). */
  defaultInput?: Record<string, string>
}) {
  const id = useId()
  const [input, setInput] = useState(() => ({ ...inputOf(request), ...defaultInput }))
  const save = useAiAction()
  const editable = (request.fields ?? []).filter((field) => field.edit)
  const set = (name: string, value: string) => setInput((now) => ({ ...now, [name]: value }))

  // A picked option with a note says so (“Channel #leadership · visible to 8 members.”).
  const changed = editable
    .map((field) => {
      const option = field.options?.find((o) => o.value === input[field.name])
      return option?.note && option.value !== field.value
        ? `${field.label ?? field.name} ${option.label} · ${option.note}.`
        : null
    })
    .find(Boolean)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Edit <code className="font-mono">{request.tool}</code>
          </DialogTitle>
          <DialogDescription>
            {changed ??
              request.editDescription ??
              `Change what ${assistantName} sends, then approve it.`}
          </DialogDescription>
        </DialogHeader>
        <form
          id={`${id}-form`}
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void save.run(() => onSave(input))
          }}
        >
          {editable.map((field) => {
            const fieldId = `${id}-${field.name}`
            const label = field.label ?? field.name
            if (field.edit === "select") {
              const picked = field.options?.find((o) => o.value === input[field.name])
              return (
                <div key={field.name} className="grid gap-2">
                  <Label htmlFor={fieldId}>{label}</Label>
                  <Select
                    value={input[field.name]}
                    onValueChange={(value) => set(field.name, value)}
                  >
                    <SelectTrigger id={fieldId} className="w-full">
                      <SelectValue>{picked?.label}</SelectValue>
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectGroup>
                        <SelectLabel>{label}</SelectLabel>
                        {(field.options ?? []).map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                            {option.hint && (
                              <span className="text-muted-foreground ml-auto pl-4 text-xs">
                                {option.hint}
                              </span>
                            )}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              )
            }
            return (
              <div key={field.name} className="grid gap-2">
                <Label htmlFor={fieldId}>{label}</Label>
                {field.edit === "textarea" ? (
                  <Textarea
                    id={fieldId}
                    className="min-h-20"
                    value={input[field.name] ?? ""}
                    onChange={(event) => set(field.name, event.target.value)}
                  />
                ) : (
                  <Input
                    id={fieldId}
                    value={input[field.name] ?? ""}
                    onChange={(event) => set(field.name, event.target.value)}
                  />
                )}
              </div>
            )
          })}
        </form>
        <ErrorText error={save.error} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} disabled={save.pending}>
            Save and approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
