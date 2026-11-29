"use client"

import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { toast } from "sonner"

import { CheckIcon } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Toaster } from "@/components/ui/sonner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { PrefsFragmentsUiArt } from "../illustrations/prefs-fragments-ui-art"
import { ResetDefaultsUiArt } from "../illustrations/reset-defaults-ui-art"
import {
  DEFAULT_PREFERENCES,
  LANGUAGES,
  LENGTHS,
  TONES,
  UNITS,
  type PreferenceOption,
  type AssistantPreferences,
} from "./preferences"

// Copyright (c) 2026 AuthUI · ai-preferences 1.0.0 · MIT License · https://authui.pro/license

/** What the card shows: the settings, the reset confirmation, or the defaults just restored. */
export type AiPreferencesView = "form" | "reset" | "restored"

export interface AiPreferencesProps {
  /** The saved preferences; default `DEFAULT_PREFERENCES`. */
  defaultValue?: AssistantPreferences
  /**
   * Saves the preferences on your backend (Save, the confirmed reset, Undo). Return an `AiError`
   * (or throw) to keep things as they were, with the error.
   */
  onSave: (preferences: AssistantPreferences) => AiResult
  /** The state shown (controlled); leave out to let the card keep it. */
  view?: AiPreferencesView
  defaultView?: AiPreferencesView
  onViewChange?: (view: AiPreferencesView) => void
  /** The answer languages to offer; default `LANGUAGES`. */
  languages?: readonly PreferenceOption[]
  /** Your assistant's name: "How Assistant writes…". */
  assistantName?: string
  className?: string
}

/** A value that is controlled when its prop is given, else kept here. */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/**
 * shadcn/ui's sonner `Toaster`, for the "Preferences saved" toast: mount it once in your layout
 * (or your own `<Toaster />` if you already have one; one per app).
 */
export function AiPreferencesToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/** The "Preferences saved" toast the card shows after Save. */
export function showAiPreferencesToast({ duration }: { duration?: number } = {}) {
  return toast.success("Preferences saved", {
    description: "Applies from your next message.",
    ...(duration !== undefined && { duration }),
  })
}

/** One setting: its name and a line under it on the left, its control on the right. */
function SettingRow({
  title,
  description,
  titleId,
  htmlFor,
  children,
}: {
  title: string
  description: string
  titleId?: string
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
      <div className="grid min-w-48 flex-1 gap-0.5">
        {htmlFor ? (
          <label htmlFor={htmlFor} id={titleId} className="text-sm font-medium">
            {title}
          </label>
        ) : (
          <p id={titleId} className="m-0 text-sm font-medium">
            {title}
          </p>
        )}
        <p className="text-muted-foreground m-0 text-[13px]">{description}</p>
      </div>
      {children}
    </div>
  )
}

/**
 * The assistant section of account settings: how it writes
 * (tone
 * , response length
 * , language and units
 * ) and what it can use
 * (web search
 * , follow-up suggestions
 * , reasoning steps
 * ). Save calls `onSave` and shows a toast (sonner: mount `AiPreferencesToaster` once)
 * ; "Reset to defaults…" asks first, saves `DEFAULT_PREFERENCES` and offers Undo
 * .
 */
export function AiPreferences({
  defaultValue = DEFAULT_PREFERENCES,
  onSave,
  view: viewProp,
  defaultView = "form",
  onViewChange,
  languages = LANGUAGES,
  assistantName = "Assistant",
  className,
}: AiPreferencesProps) {
  const id = useId()
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [prefs, setPrefs] = useState(() =>
    defaultView === "restored" ? DEFAULT_PREFERENCES : defaultValue,
  )
  /** What Undo brings back after a reset. */
  const [before, setBefore] = useState(defaultValue)
  const action = useAiAction()

  function set(patch: Partial<AssistantPreferences>) {
    setPrefs({ ...prefs, ...patch })
    if (view === "restored") setView("form")
  }

  async function save() {
    if (!(await action.run(() => onSave(prefs)))) return
    showAiPreferencesToast()
    if (view === "restored") setView("form")
  }

  async function reset() {
    if (!(await action.run(() => onSave(DEFAULT_PREFERENCES)))) return
    setBefore(prefs)
    setPrefs(DEFAULT_PREFERENCES)
    setView("restored")
  }

  async function undo() {
    if (!(await action.run(() => onSave(before)))) return
    setPrefs(before)
    setView("form")
  }

  return (
    <Card className={cn("w-full max-w-[40rem]", className)}>
      <CardHeader className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="grid gap-1.5">
          <CardTitle>{assistantName}</CardTitle>
          <CardDescription>
            How {assistantName} writes and what it can use. Applies to your account only.
          </CardDescription>
        </div>
        <PrefsFragmentsUiArt className="shrink-0 self-center sm:self-start" />
      </CardHeader>
      <CardContent className="divide-y">
        <SettingRow title="Tone" titleId={`${id}-tone`} description="The voice of every answer.">
          <Tabs
            value={prefs.tone}
            onValueChange={(tone) =>
              set({ tone: TONES.find((t) => t.value === tone)?.value ?? prefs.tone })
            }
            className="max-w-full"
          >
            <TabsList aria-labelledby={`${id}-tone`} className="max-w-full overflow-x-auto">
              {TONES.map((tone) => (
                <TabsTrigger key={tone.value} value={tone.value}>
                  {tone.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </SettingRow>
        <SettingRow
          title="Response length"
          titleId={`${id}-length`}
          description="Longer answers take more time to read and write."
        >
          <Tabs
            value={prefs.length}
            onValueChange={(length) =>
              set({ length: LENGTHS.find((l) => l.value === length)?.value ?? prefs.length })
            }
          >
            <TabsList aria-labelledby={`${id}-length`}>
              {LENGTHS.map((length) => (
                <TabsTrigger key={length.value} value={length.value}>
                  {length.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </SettingRow>
        <SettingRow title="Language and units" description="Used when your message doesn't say.">
          <div className="flex flex-wrap gap-2">
            <Select value={prefs.language} onValueChange={(language) => set({ language })}>
              <SelectTrigger size="sm" aria-label="Answer language" className="min-w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((language) => (
                  <SelectItem key={language.value} value={language.value}>
                    {language.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={prefs.units}
              onValueChange={(units) =>
                set({ units: units === "imperial" ? "imperial" : "metric" })
              }
            >
              <SelectTrigger size="sm" aria-label="Units" className="min-w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {UNITS.map((units) => (
                  <SelectItem key={units.value} value={units.value}>
                    {units.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </SettingRow>
        <SettingRow
          title="Web search"
          htmlFor={`${id}-web`}
          description="Look up current information and cite sources."
        >
          <Switch
            id={`${id}-web`}
            checked={prefs.webSearch}
            onCheckedChange={(webSearch) => set({ webSearch })}
          />
        </SettingRow>
        <SettingRow
          title="Follow-up suggestions"
          htmlFor={`${id}-suggestions`}
          description="Show next questions under answers."
        >
          <Switch
            id={`${id}-suggestions`}
            checked={prefs.suggestions}
            onCheckedChange={(suggestions) => set({ suggestions })}
          />
        </SettingRow>
        <SettingRow
          title="Show reasoning"
          htmlFor={`${id}-reasoning`}
          description="Keep “Thought for 5s” steps open."
        >
          <Switch
            id={`${id}-reasoning`}
            checked={prefs.reasoning}
            onCheckedChange={(reasoning) => set({ reasoning })}
          />
        </SettingRow>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        {view === "restored" ? (
          <p
            role="status"
            className="text-muted-foreground m-0 flex items-center gap-2 text-[13px] [&_svg]:size-4"
          >
            <span className="text-emerald-600 dark:text-emerald-400">
              <CheckIcon />
            </span>
            Defaults restored
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={action.pending}
              onClick={() => void undo()}
            >
              Undo
            </Button>
          </p>
        ) : (
          <Button type="button" variant="outline" onClick={() => setView("reset")}>
            Reset to defaults…
          </Button>
        )}
        <ErrorText
          error={view === "reset" ? null : action.error}
          className="basis-full sm:order-1"
        />
        <Button
          type="button"
          className="ml-auto"
          disabled={action.pending}
          onClick={() => void save()}
        >
          Save
        </Button>
      </CardFooter>
      <AlertDialog
        open={view === "reset"}
        onOpenChange={(open) => setView(open ? "reset" : "form")}
      >
        <AlertDialogContent className="sm:max-w-md">
          <ResetDefaultsUiArt className="mx-auto" />
          <AlertDialogHeader>
            <AlertDialogTitle>Reset {assistantName} settings?</AlertDialogTitle>
            <AlertDialogDescription>
              Tone, length, language, units and the switches go back to their defaults. Your chats
              and memory stay as they are.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ErrorText error={view === "reset" ? action.error : null} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button type="button" disabled={action.pending} onClick={() => void reset()}>
              Reset settings
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
