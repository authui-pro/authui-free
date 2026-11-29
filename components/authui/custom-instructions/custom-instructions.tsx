"use client"

import { useId, useState, type ComponentProps } from "react"
import { toast } from "sonner"

import { Suggestion } from "@/components/ai-elements/suggestion"
import { CheckIcon, PlusIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { CrumpledNotePencilArt } from "../illustrations/crumpled-note-pencil-art"
import { NotepadSparkPencilArt } from "../illustrations/notepad-spark-pencil-art"
import { HowInstructionsWork } from "./how-instructions-work"
import { InstructionField } from "./instruction-field"
import {
  addExample,
  usesExample,
  type InstructionExample,
  EMPTY_INSTRUCTIONS,
  type CustomInstructions,
} from "./instructions"
import { PrivacyNote } from "./privacy-note"

// Copyright (c) 2026 AuthUI · custom-instructions 1.0.0 · MIT License · https://authui.pro/license

/** What the card shows: the fields, or "Discard changes?" over them. */
export type CustomInstructionsView = "form" | "discard"

export interface CustomInstructionsProps {
  /** The saved instructions; default empty. */
  defaultValue?: CustomInstructions
  /** Unsaved edits to start from (e.g. a draft kept in local storage). */
  initialDraft?: Partial<CustomInstructions>
  /**
   * Saves the instructions on your backend. Return an `AiError` (or throw) to keep the edits, with
   * the error.
   */
  onSave: (instructions: CustomInstructions) => AiResult
  /** The state shown (controlled); leave out to let the card keep it. */
  view?: CustomInstructionsView
  defaultView?: CustomInstructionsView
  onViewChange?: (view: CustomInstructionsView) => void
  /** "Try adding" chips under the first field; default `ABOUT_CHIPS`. */
  aboutExamples?: readonly InstructionExample[]
  /** "Try adding" chips under the second field; default `STYLE_CHIPS`. */
  styleExamples?: readonly InstructionExample[]
  /** Your assistant's name: "What should Assistant know about you?". */
  assistantName?: string
  className?: string
}

/** Lines to add about the person (Example Inc.'s Head of Growth). */
export const ABOUT_CHIPS: readonly InstructionExample[] = [
  { id: "role", label: "Your role", text: "My role: Head of Growth at Example Inc." },
  { id: "team", label: "Your team", text: "My team is six people in growth and lifecycle." },
  {
    id: "goals",
    label: "Current goals",
    text: "Current goal: lift trial-to-paid conversion to 12% by Q1.",
  },
]

/** Lines to add about answers. */
export const STYLE_CHIPS: readonly InstructionExample[] = [
  { id: "format", label: "Format", text: "Put comparisons in a table." },
  { id: "length", label: "Length", text: "Stop at five bullet points." },
  { id: "avoid", label: "Things to avoid", text: "Avoid jargon and don't guess numbers." },
]

/**
 * shadcn/ui's sonner `Toaster`, for the card's toasts: mount it once in your layout (or your own
 * `<Toaster />` if you already have one; one per app).
 */
export function CustomInstructionsToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/** "Try adding:" and a chip per example; a chip whose line is in the field is ticked. */
function TryAdding({
  value,
  examples,
  onAdd,
}: {
  value: string
  examples: readonly InstructionExample[]
  onAdd: (example: InstructionExample) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground text-[13px]">Try adding:</span>
      {examples.map((example) => {
        const used = usesExample(value, example)
        return (
          <Suggestion
            key={example.id}
            suggestion={example.label}
            disabled={used}
            aria-label={used ? `${example.label} (added)` : `Add ${example.label.toLowerCase()}`}
            onClick={() => onAdd(example)}
            className="h-7 gap-1.5 px-3 font-normal [&_svg]:size-3.5"
          >
            {used ? (
              <CheckIcon />
            ) : (
              <PlusIcon />
            )}
            {example.label}
          </Suggestion>
        )
      })}
    </div>
  )
}

const same = (a: CustomInstructions, b: CustomInstructions) =>
  a.about === b.about && a.style === b.style && a.enabled === b.enabled

/**
 * Custom instructions in settings: "What should Assistant know about you?" and "How should it
 * respond?"
 * with counters
 * and "Try adding" chips (AI Elements `Suggestion`)
 * , an Apply to new chats switch
 * . Save calls `onSave` and shows a toast (sonner: mount `CustomInstructionsToaster` once);
 * Cancel asks before discarding edits.
 */
export function CustomInstructionsCard({
  defaultValue = EMPTY_INSTRUCTIONS,
  initialDraft,
  onSave,
  view: viewProp,
  defaultView = "form",
  onViewChange,
  aboutExamples = ABOUT_CHIPS,
  styleExamples = STYLE_CHIPS,
  assistantName = "Assistant",
  className,
}: CustomInstructionsProps) {
  const id = useId()
  const [ownView, setOwnView] = useState(defaultView)
  const view = viewProp ?? ownView
  const setView = (next: CustomInstructionsView) => {
    if (viewProp === undefined) setOwnView(next)
    onViewChange?.(next)
  }
  const [saved, setSaved] = useState(defaultValue)
  const [draft, setDraft] = useState({ ...defaultValue, ...initialDraft })
  const action = useAiAction()
  const dirty = !same(draft, saved)
  const set = (patch: Partial<CustomInstructions>) => setDraft({ ...draft, ...patch })

  const aboutLabel = `What should ${assistantName} know about you?`
  const styleLabel = `How should ${assistantName} respond?`
  const edited = [
    draft.about !== saved.about && aboutLabel,
    draft.style !== saved.style && styleLabel,
  ].filter(Boolean)

  async function save() {
    if (!(await action.run(() => onSave(draft)))) return
    setSaved(draft)
    toast.success("Instructions saved", {
      description: draft.enabled ? "Applies to new chats." : "Off for new chats.",
    })
  }

  function discard() {
    setDraft(saved)
    action.setError(null)
    setView("form")
    toast("Changes discarded", { description: "Saved instructions are unchanged." })
  }

  return (
    <Card className={cn("w-full max-w-[40rem]", className)}>
      <CardHeader className="flex items-start justify-between gap-4">
        <div className="grid gap-1.5 self-center">
          <CardTitle>Custom instructions</CardTitle>
          <CardDescription>
            {assistantName} reads these before every chat, so you don’t have to repeat yourself.
          </CardDescription>
        </div>
        <NotepadSparkPencilArt className="shrink-0" />
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-3">
          <InstructionField
            id={`${id}-about`}
            label={aboutLabel}
            value={draft.about}
            onChange={(about) => set({ about })}
            counter
          />
          <TryAdding
            value={draft.about}
            examples={aboutExamples}
            onAdd={(example) => set({ about: addExample(draft.about, example) })}
          />
        </div>
        <div className="grid gap-3">
          <InstructionField
            id={`${id}-style`}
            label={styleLabel}
            value={draft.style}
            onChange={(style) => set({ style })}
            counter
          />
          <TryAdding
            value={draft.style}
            examples={styleExamples}
            onAdd={(example) => set({ style: addExample(draft.style, example) })}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="grid gap-0.5">
            <label htmlFor={`${id}-enabled`} className="text-sm font-medium">
              Apply to new chats
            </label>
            <p className="text-muted-foreground m-0 text-[13px]">
              Chats you already started keep their current instructions.
            </p>
          </div>
          <Switch
            id={`${id}-enabled`}
            checked={draft.enabled}
            onCheckedChange={(enabled) => set({ enabled })}
          />
        </div>
        <PrivacyNote>
          Only you can see these. They are sent with your messages to the model.
        </PrivacyNote>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        <HowInstructionsWork assistantName={assistantName} className="mr-auto" />
        <ErrorText
          error={view === "form" ? action.error : null}
          className="basis-full sm:order-first"
        />
        <Button
          type="button"
          variant="outline"
          className="ml-auto flex-1 sm:flex-none"
          disabled={!dirty || action.pending}
          onClick={() => setView("discard")}
        >
          Cancel
        </Button>
        <Button
          type="button"
          className="flex-1 sm:flex-none"
          disabled={action.pending}
          onClick={() => void save()}
        >
          Save
        </Button>
      </CardFooter>
      <AlertDialog
        open={view === "discard"}
        onOpenChange={(open) => setView(open ? "discard" : "form")}
      >
        <AlertDialogContent className="sm:max-w-md">
          <CrumpledNotePencilArt className="mx-auto" />
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              {edited.length === 1
                ? `Your edits to “${edited[0]}” will be lost.`
                : edited.length === 2
                  ? "Your edits to both fields will be lost."
                  : "Your changes will be lost."}{" "}
              The saved instructions stay as they were.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <Button type="button" variant="destructive" onClick={discard}>
              Discard changes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
