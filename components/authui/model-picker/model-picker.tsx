"use client"

import { useState } from "react"

import {
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorName,
} from "@/components/ai-elements/model-selector"
import { ModelSelectorSeparator } from "@/components/ai-elements/model-selector"
import { ModelSelectorEmpty, ModelSelectorInput } from "@/components/ai-elements/model-selector"
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input"
import { ChevronDownIcon, ArrowRightIcon, LayersIcon, GaugeIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command } from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { CompareModelsSheet } from "./model-parts"
import { ModelMark } from "./model-parts"
import { ModelBadge } from "./model-parts"
import { ComparePlansSheet, PlanBadge, UpgradedDialog } from "./model-parts"
import type { AiModel } from "./models"
import { EFFORTS, type Effort } from "./models"
import { perMessage } from "./models"
import type { PlanOffer, UpgradeReceipt } from "./models"
import { UpgradeDialog } from "./upgrade-dialog"

// Copyright (c) 2026 AuthUI · model-picker 1.0.0 · MIT License · https://authui.pro/license

/** The menu, dialog or sheet open beside the composer, or none. */
export type ModelPickerPanel =
  | "models"
  | "effort"
  | "upgrade"
  | "upgraded"
  | "plans"
  | "compare"
  | null

/** What the composer sends: the text, the files and the model (and effort) chosen for it. */
export interface ModelPickerMessage extends PromptInputMessage {
  model: string
  effort: Effort
}

export interface ModelPickerProps {
  /** The models, in menu order. Locked ones need `offer.plan`. */
  models: readonly AiModel[]
  /** The chat's model id (controlled); leave out to let the block keep it. */
  model?: string
  defaultModel?: string
  onModelChange?: (modelId: string) => void
  /**
   * The workspace's default model: when the chat uses another one, a line under the composer
   * says so. Default `defaultModel`.
   */
  workspaceModel?: string
  /** How hard the model thinks (controlled); leave out to let the block keep it. */
  effort?: Effort
  defaultEffort?: Effort
  onEffortChange?: (effort: Effort) => void
  /** Sends the message (AI Elements `PromptInput`): call your chat API with `model`. */
  onSubmit: (message: ModelPickerMessage) => void | Promise<void>
  /** The plan locked models need and what the upgrade says. */
  offer: PlanOffer
  /**
   * Upgrades the workspace (e.g. opens your checkout and resolves when it is paid). Return what to
   * show in "You're on Team", or an `AiError` (or throw) to keep the dialog with the error.
   */
  onUpgrade: () => AiResult<UpgradeReceipt | void>
  /** Whether the workspace already upgraded (locked models open). */
  defaultUpgraded?: boolean
  /** What `onUpgrade` reported, when the block starts past the upgrade. */
  defaultReceipt?: UpgradeReceipt
  /** The open menu, dialog or sheet (controlled); leave out to let the block keep it. */
  panel?: ModelPickerPanel
  defaultPanel?: ModelPickerPanel
  onPanelChange?: (panel: ModelPickerPanel) => void
  /** Your assistant's name, for "Ask Assistant anything…". */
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
 * A prompt composer (AI Elements `PromptInput`) with a model menu beside send
 * : search,
 * each model with its mark
 * , what it is good at
 * , its credits per message
 * ; models of a higher plan show its gate and open "Upgrade to Team?", then "You're on Team"
 * . A second menu sets the effort (Fast / Balanced / Thorough)
 * . The menu is AI Elements `ModelSelector` parts in a popover.
 */
export function ModelPicker({
  models,
  model: modelProp,
  defaultModel,
  onModelChange,
  workspaceModel,
  effort: effortProp,
  defaultEffort = "balanced",
  onEffortChange,
  onSubmit,
  offer,
  onUpgrade,
  defaultUpgraded = false,
  defaultReceipt,
  panel: panelProp,
  defaultPanel = null,
  onPanelChange,
  assistantName = "Assistant",
  className,
}: ModelPickerProps) {
  const first = defaultModel ?? models.find((m) => !m.locked)?.id ?? ""
  const [modelId, setModelId] = useControllable(modelProp, first, onModelChange)
  const [panel, setPanel] = useControllable(panelProp, defaultPanel, onPanelChange)
  const [effort, setEffort] = useControllable(effortProp, defaultEffort, onEffortChange)
  const [upgraded, setUpgraded] = useState(defaultUpgraded)
  const [receipt, setReceipt] = useState<UpgradeReceipt | null>(defaultReceipt ?? null)
  /** The locked model that opened the upgrade, to switch to after it. */
  const [wanted, setWanted] = useState<AiModel | null>(models.find((m) => m.locked) ?? null)
  const upgrade = useAiAction()
  const isLocked = (m: AiModel) => !!m.locked && !upgraded
  const listed = models
  const current = models.find((m) => m.id === modelId)
  const baseline = workspaceModel ?? first
  const note =
    current && `New messages in this chat use ${current.name} · ${perMessage(current.credits)}.`

  function choose(next: AiModel) {
    if (isLocked(next)) {
      setWanted(next)
      setPanel("upgrade")
      return
    }
    setModelId(next.id)
    setPanel(null)
  }

  async function runUpgrade() {
    let done: UpgradeReceipt | null = null
    const ok = await upgrade.run(async () => {
      const result = await onUpgrade()
      if (isAiError(result)) return result
      done = result ?? null
    })
    if (!ok) return
    setReceipt(done)
    setUpgraded(true)
    setPanel("upgraded")
  }

  const closeTo = (open: boolean, name: NonNullable<ModelPickerPanel>) =>
    setPanel(open ? name : null)

  return (
    <div className={cn("grid w-full gap-2", className)}>
      <PromptInput
        onSubmit={(message) =>
          onSubmit({
            ...message,
            model: modelId,
            effort,
          })
        }
      >
        <PromptInputHeader>
          <PromptInputAttachments>
            {(file) => <PromptInputAttachment data={file} />}
          </PromptInputAttachments>
        </PromptInputHeader>
        <PromptInputBody>
          <PromptInputTextarea placeholder={`Ask ${assistantName} anything…`} />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools>
            <PromptInputActionMenu>
              <PromptInputActionMenuTrigger aria-label="Attach" />
              <PromptInputActionMenuContent>
                <PromptInputActionAddAttachments label="Upload a file" />
              </PromptInputActionMenuContent>
            </PromptInputActionMenu>
          </PromptInputTools>
          <PromptInputTools>
            <Popover open={panel === "models"} onOpenChange={(open) => closeTo(open, "models")}>
              <PopoverTrigger asChild>
                <PromptInputButton
                  size="sm"
                  variant="outline"
                  aria-label={`Model: ${current?.name ?? "none"}`}
                >
                  {current?.name ?? "Model"}
                  <ChevronDownIcon />
                </PromptInputButton>
              </PopoverTrigger>
              <PopoverContent
                side="top"
                align="end"
                className="w-[min(26rem,calc(100vw-2rem))] p-0"
              >
                <Command loop>
                  <ModelSelectorInput placeholder="Search models…" />
                  <ModelSelectorList className="max-h-[min(28rem,60vh)]">
                    <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                    <ModelSelectorGroup heading="Model">
                      {listed.map((m) => (
                        <ModelSelectorItem
                          key={m.id}
                          value={m.name}
                          data-checked={m.id === modelId}
                          onSelect={() => choose(m)}
                          className="items-start gap-2 py-2"
                        >
                          <ModelMark model={m} className="mt-px" />
                          <span className="grid min-w-0 flex-1 gap-0.5">
                            <span className="flex min-w-0 items-center gap-2">
                              <ModelSelectorName className="min-w-0 flex-initial font-medium">
                                {m.name}
                              </ModelSelectorName>
                              {m.badge && <ModelBadge label={m.badge} />}
                              {isLocked(m) && <PlanBadge plan={offer.plan} />}
                              <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                                {perMessage(m.credits)}
                              </span>
                            </span>
                            {m.description && (
                              <span className="text-muted-foreground text-xs">{m.description}</span>
                            )}
                          </span>
                        </ModelSelectorItem>
                      ))}
                    </ModelSelectorGroup>
                    {!upgraded && models.some((m) => m.locked) && (
                      <>
                        <ModelSelectorSeparator />
                        <ModelSelectorGroup>
                          <ModelSelectorItem
                            value={`Upgrade to ${offer.plan}`}
                            onSelect={() => setPanel("upgrade")}
                          >
                            <ArrowRightIcon />
                            Upgrade to {offer.plan}
                          </ModelSelectorItem>
                        </ModelSelectorGroup>
                      </>
                    )}
                    <ModelSelectorSeparator />
                    <ModelSelectorGroup>
                      <ModelSelectorItem
                        value="Compare models"
                        onSelect={() => setPanel("compare")}
                      >
                        <LayersIcon />
                        Compare models
                      </ModelSelectorItem>
                    </ModelSelectorGroup>
                  </ModelSelectorList>
                </Command>
              </PopoverContent>
            </Popover>

            <DropdownMenu
              open={panel === "effort"}
              onOpenChange={(open) => closeTo(open, "effort")}
            >
              <DropdownMenuTrigger asChild>
                <PromptInputButton size="sm" aria-label={`Effort: ${effort}`}>
                  <GaugeIcon />
                  {EFFORTS.find((e) => e.id === effort)?.label}
                  <ChevronDownIcon />
                </PromptInputButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end" className="w-64">
                <DropdownMenuLabel>Effort</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={effort}
                  onValueChange={(value) => setEffort(value as Effort)}
                >
                  {EFFORTS.map((e) => (
                    <DropdownMenuRadioItem key={e.id} value={e.id}>
                      {e.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <p className="text-muted-foreground m-0 px-2 py-1.5 text-xs">
                  Credits per message stay the same.
                </p>
              </DropdownMenuContent>
            </DropdownMenu>
            <PromptInputSubmit />
          </PromptInputTools>
        </PromptInputFooter>
      </PromptInput>

      {current && current.id !== baseline && (
        <p role="status" className="text-muted-foreground m-0 px-1 text-[13px]">
          {note}
        </p>
      )}

      <UpgradeDialog
        open={panel === "upgrade"}
        onOpenChange={(open) => closeTo(open, "upgrade")}
        offer={offer}
        onUpgrade={() => void runUpgrade()}
        pending={upgrade.pending}
        error={panel === "upgrade" ? upgrade.error : null}
        onComparePlans={() => setPanel("plans")}
      />
      <ComparePlansSheet
        open={panel === "plans"}
        onOpenChange={(open) => closeTo(open, "plans")}
        offer={offer}
        models={models}
        onUpgrade={() => void runUpgrade()}
        pending={upgrade.pending}
        error={panel === "plans" ? upgrade.error : null}
        onCompareModels={() => setPanel("compare")}
      />
      <UpgradedDialog
        open={panel === "upgraded"}
        onOpenChange={(open) => closeTo(open, "upgraded")}
        plan={offer.plan}
        receipt={receipt}
        action={
          wanted ? (
            <Button
              type="button"
              onClick={() => {
                setModelId(wanted.id)
                setPanel(null)
              }}
            >
              Use {wanted.name}
            </Button>
          ) : (
            <Button type="button" onClick={() => setPanel(null)}>
              Done
            </Button>
          )
        }
      />
      <ErrorText error={panel === null ? upgrade.error : null} />
      <CompareModelsSheet
        open={panel === "compare"}
        onOpenChange={(open) => closeTo(open, "compare")}
        models={listed}
        plan={upgraded ? undefined : offer.plan}
      />
    </div>
  )
}
