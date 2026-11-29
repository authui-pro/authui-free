"use client"

import {
  useEffect,
  useId,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { toast } from "sonner"

import { Confirmation, ConfirmationActions } from "@/components/ai-elements/confirmation"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
} from "@/components/ai-elements/conversation"
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
} from "@/components/ai-elements/message"
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input"
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion"
import { Tool, ToolContent, ToolHeader, ToolInput } from "@/components/ai-elements/tool"
import { CheckIcon, EllipsisIcon, XIcon, CopyIcon, CircleCheckIcon, BanIcon, PencilIcon } from "lucide-react"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

import { isAiError } from "../ai-kit/ai-error"
import { AssistantMessage } from "../ai-kit/assistant-message"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { ClearChatUiArt } from "../illustrations/clear-chat-ui-art"
import { NewChatUiArt } from "../illustrations/new-chat-ui-art"
import { ApproveButton } from "./approve-button"
import { ToolEditDialog } from "./tool-edit-dialog"
import { ToolHeading, ToolKindIcon } from "./tool-parts"
import { KeyHints } from "./tool-parts"
import { ToolParams } from "./tool-parts"
import { ToolPreviewView } from "./tool-parts"
import { ToolReason } from "./tool-parts"
import { RiskBadge } from "./tool-parts"
import {
  clockNow,
  decidedLine,
  inputOf,
  type ApprovalScope,
  type ToolDecision,
  type ToolKind,
  type ToolOutcome,
  type ToolRequest,
  type ToolResult,
} from "./tool-request"

// Copyright (c) 2026 AuthUI · tool-approval 1.0.0 · MIT License · https://authui.pro/license

/** Where the chat is: waiting on the request, after Approve, after Deny, or cleared. */
export type ToolApprovalView = "waiting" | "approved" | "denied" | "cleared"

/** A finished step of the agent, shown above the request (“Read analytics · 6s”). */
export interface ToolStep {
  id: string
  /** “done” draws a check; a tool kind draws its icon. */
  kind?: "done" | ToolKind
  label: ReactNode
  detail?: string
}

/** A file the chat made that stays when the chat is cleared. */
export interface KeptFile {
  name: string
  /** Where it stays (“Docs”); default “your files”. */
  place?: string
}

export interface ToolApprovalProps {
  /** The tool call the agent waits on. */
  request: ToolRequest
  /** What the person asked. */
  prompt: string
  /** The agent's finished steps before the request. */
  steps?: readonly ToolStep[]
  /** The assistant's line before the request (“The report is ready. I need your OK…”). */
  intro?: ReactNode
  /**
   * Runs the tool on your backend with the person's scope and arguments. Return what happened
   * (`ToolResult`), or an `AiError` (or throw) to keep the request open.
   */
  onApprove: (request: ToolRequest, approval: ToolDecision) => AiResult<ToolResult | void>
  /** Tells the agent no. Return what it says next (`ToolResult.text`), or an `AiError`. */
  onDeny: (request: ToolRequest) => AiResult<ToolResult | void>
  /** Clears the chat on your backend (the ⋯ menu's “Clear chat…”); leave out to hide it. */
  onClearChat?: () => AiResult
  /** The ⋯ menu's “Tool permissions” (your settings page); leave out to hide it. */
  onOpenPermissions?: () => void
  /** The panel's ×; leave out to hide it. */
  onClose?: () => void
  /** Sends the next message once the request is decided. */
  onSend?: (message: PromptInputMessage) => void
  /** The file the run made, kept when the chat is cleared. */
  keptFile?: KeptFile
  /** A second suggestion after Deny (“Open the report”). */
  followUp?: { label: string; onClick: () => void }
  /** The suggestion after Deny that approves after all; default “Run it now”. */
  retryLabel?: string
  /** Who decides, for “Approved by Jordan Doe · 10:43”. */
  userName?: string
  /** Your assistant's name: the panel's title. */
  assistantName?: string
  /** Where the chat is (controlled); leave out to let the block keep it. */
  view?: ToolApprovalView
  defaultView?: ToolApprovalView
  onViewChange?: (view: ToolApprovalView) => void
  /** The decision to show in “approved” / “denied” when you start there. */
  defaultOutcome?: Partial<ToolOutcome>
  /** A dialog open at the start: “edit” or “clear”. */
  defaultDialog?: "edit" | "clear" | null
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
 * shadcn/ui's sonner `Toaster`, for “Chat cleared”: mount it once in your layout (or keep your own
 * `<Toaster />`; one per app).
 */
export function ToolApprovalToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/** The “Chat cleared” toast; call it yourself to show the same toast elsewhere. */
export function showChatClearedToast(
  keptFile?: KeptFile,
  { duration }: { duration?: number } = {},
) {
  return toast.success("Chat cleared", {
    ...(keptFile && {
      description: `${keptFile.name} is still in ${keptFile.place ?? "your files"}.`,
    }),
    ...(duration !== undefined && { duration }),
  })
}

function StepRow({
  kind,
  children,
  detail,
}: {
  kind?: ToolStep["kind"]
  children: ReactNode
  detail?: string
}) {
  return (
    <li className="flex min-w-0 items-center gap-2 text-[13px]">
      <span className="text-muted-foreground shrink-0 [&_svg]:size-3.5">
        {kind === "done" ? (
          <CheckIcon />
        ) : (
          <ToolKindIcon kind={kind} />
        )}
      </span>
      <span className="min-w-0 truncate">
        {children}
        {detail && <span className="text-muted-foreground ml-2">{detail}</span>}
      </span>
    </li>
  )
}

/**
 * An assistant chat panel waiting on a tool call (AI Elements `Conversation`, `Message`,
 * `Confirmation`, `PromptInput`): what the tool does
 * , a risk badge
 * , the agent's reason
 * , the parameters
 * , a preview
 * ; Edit before running
 * ; Deny and Approve
 * (its menu: Approve once, Always allow)
 * ; Enter approves and Esc denies while the request has focus
 * . The prompt stays locked until a decision. After it: the run's result (AI Elements `Tool`) or
 * the agent's reply with suggestions. The ⋯ menu clears the chat (an alert dialog, then a new chat).
 */
export function ToolApproval({
  request,
  prompt,
  steps = [],
  intro,
  onApprove,
  onDeny,
  onClearChat,
  onOpenPermissions,
  onClose,
  onSend,
  keptFile,
  followUp,
  retryLabel = "Run it now",
  userName,
  assistantName = "Assistant",
  view: viewProp,
  defaultView = "waiting",
  onViewChange,
  defaultOutcome,
  defaultDialog = null,
  className,
}: ToolApprovalProps) {
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [outcome, setOutcome] = useState<ToolOutcome>({
    requestId: request.id,
    tool: request.tool,
    approved: defaultView !== "denied",
    input: inputOf(request),
    ...defaultOutcome,
  })
  const [dialog, setDialog] = useState<"edit" | "clear" | null>(defaultDialog)
  const [copied, setCopied] = useState(false)
  const decide = useAiAction()
  const clear = useAiAction()
  const hintId = useId()
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  /** Calls your backend; on success shows the result. Returns an `AiError` to keep the request. */
  async function settle(approved: boolean, scope: ApprovalScope, input: Record<string, string>) {
    const value = approved ? await onApprove(request, { scope, input }) : await onDeny(request)
    if (isAiError(value)) return value
    const result = (value ?? {}) as ToolResult
    setOutcome({
      ...result,
      requestId: request.id,
      tool: request.tool,
      approved,
      scope,
      by: userName,
      at: result.at ?? clockNow(),
      input,
    })
    setDialog(null)
    setView(approved ? "approved" : "denied")
  }
  const approve = (scope: ApprovalScope) =>
    void decide.run(() => settle(true, scope, inputOf(request)))
  const deny = () => void decide.run(() => settle(false, "once", inputOf(request)))

  async function clearChat() {
    if (await clear.run(() => onClearChat?.())) {
      setDialog(null)
      setView("cleared")
      showChatClearedToast(keptFile)
    }
  }

  /** Enter approves and Esc denies while focus is on the request (not on a control in it). */
  function onKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (view !== "waiting" || decide.pending || event.target !== event.currentTarget) return
    if (event.key === "Enter") {
      event.preventDefault()
      approve("once")
    } else if (event.key === "Escape") {
      event.preventDefault()
      deny()
    }
  }

  const waiting = view === "waiting"
  const cleared = view === "cleared"
  const menu = Boolean(onClearChat || onOpenPermissions)

  return (
    <section
      aria-label={assistantName}
      className={cn(
        "bg-card text-card-foreground flex h-[50rem] max-h-full w-full max-w-[26rem] flex-col overflow-hidden rounded-xl border",
        className,
      )}
    >
      <header className="flex h-13 shrink-0 items-center gap-1 border-b pr-2 pl-4">
        <h2 className="m-0 flex-1 truncate text-sm font-semibold">
          {cleared ? "New chat" : assistantName}
        </h2>
        {menu && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Chat menu">
                <EllipsisIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              {onOpenPermissions && (
                <DropdownMenuItem onSelect={onOpenPermissions}>Tool permissions</DropdownMenuItem>
              )}
              {onOpenPermissions && onClearChat && !cleared && <DropdownMenuSeparator />}
              {onClearChat && !cleared && (
                <DropdownMenuItem variant="destructive" onSelect={() => setDialog("clear")}>
                  Clear chat…
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {onClose && (
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Close" onClick={onClose}>
            <XIcon />
          </Button>
        )}
      </header>

      {cleared ? (
        <ConversationEmptyState className="min-h-0 flex-1">
          <NewChatUiArt />
          <div className="grid gap-1">
            <h3 className="m-0 text-sm font-medium">Chat cleared</h3>
            <p className="text-muted-foreground m-0 max-w-72 text-[13px]">
              {keptFile && `${keptFile.name} is still in ${keptFile.place ?? "your files"}. `}
              Ask {assistantName} anything.
            </p>
          </div>
        </ConversationEmptyState>
      ) : (
        <Conversation className="min-h-0">
          <ConversationContent className="gap-5 p-4">
            <Message from="user">
              <MessageContent>{prompt}</MessageContent>
            </Message>
            <AssistantMessage
              footer={
                !waiting && outcome.approved && outcome.text ? (
                  <MessageActions className="-ml-1.5">
                    <MessageAction
                      label={copied ? "Copied" : "Copy"}
                      onClick={() => {
                        void navigator.clipboard
                          .writeText(outcome.text ?? "")
                          .then(() => setCopied(true))
                      }}
                    >
                      {copied ? (
                        <CheckIcon />
                      ) : (
                        <CopyIcon />
                      )}
                    </MessageAction>
                  </MessageActions>
                ) : undefined
              }
            >
              {(steps.length > 0 || !waiting) && (
                <ul className="m-0 grid list-none gap-2 p-0">
                  {steps.map((step) => (
                    <StepRow key={step.id} kind={step.kind} detail={step.detail}>
                      {step.label}
                    </StepRow>
                  ))}
                  {!waiting && (
                    <li className="flex items-center gap-2 text-[13px]">
                      <span
                        className={cn(
                          "shrink-0 [&_svg]:size-3.5",
                          outcome.approved
                            ? "text-green-700 dark:text-green-400"
                            : "text-muted-foreground",
                        )}
                      >
                        {outcome.approved ? (
                          <CircleCheckIcon />
                        ) : (
                          <BanIcon />
                        )}
                      </span>
                      {decidedLine(outcome)}
                    </li>
                  )}
                  {!waiting && outcome.approved && (
                    <StepRow kind={request.kind} detail={outcome.summary}>
                      Ran <code className="font-mono">{request.tool}</code>
                    </StepRow>
                  )}
                </ul>
              )}
              {waiting && intro && <div>{intro}</div>}
              {waiting && (
                <Confirmation
                  approval={{ id: request.id }}
                  state="approval-requested"
                  className="bg-card gap-3 p-3"
                  tabIndex={0}
                  aria-describedby={hintId}
                  onKeyDown={onKeys}
                >
                  <ToolHeading request={request} />
                  {request.risk && <RiskBadge tone={request.riskTone}>{request.risk}</RiskBadge>}
                  {request.reason && <ToolReason>{request.reason}</ToolReason>}
                  <ToolParams request={request} />
                  {request.preview && <ToolPreviewView preview={request.preview} />}
                  <ConfirmationActions className="w-full flex-wrap self-stretch">
                    {(request.fields ?? []).some((field) => field.edit) && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mr-auto"
                        aria-haspopup="dialog"
                        onClick={() => setDialog("edit")}
                      >
                        <PencilIcon />
                        Edit
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={decide.pending}
                      onClick={deny}
                    >
                      Deny
                    </Button>
                    <ApproveButton
                      request={request}
                      disabled={decide.pending}
                      onApprove={approve}
                    />
                  </ConfirmationActions>
                  <ErrorText error={decide.error} />
                </Confirmation>
              )}
              {!waiting && outcome.approved && (
                <Tool className="mb-0">
                  <ToolHeader
                    type={`tool-${request.tool}`}
                    title={request.tool}
                    state="output-available"
                    className="font-mono"
                  />
                  <ToolContent>
                    <ToolInput input={outcome.input} />
                  </ToolContent>
                </Tool>
              )}
              {!waiting && outcome.text && <p className="m-0">{outcome.text}</p>}
              {!waiting && !outcome.approved && (
                <>
                  <Suggestions>
                    <Suggestion suggestion={retryLabel} onClick={() => approve("once")} />
                    {followUp && (
                      <Suggestion suggestion={followUp.label} onClick={followUp.onClick} />
                    )}
                  </Suggestions>
                  <ErrorText error={decide.error} />
                </>
              )}
            </AssistantMessage>
          </ConversationContent>
        </Conversation>
      )}

      <div className="grid shrink-0 gap-2 p-4 pt-2">
        <PromptInput
          onSubmit={(message) => {
            if (!message.text.trim() && message.files.length === 0) return
            onSend?.(message)
          }}
        >
          <PromptInputHeader>
            <PromptInputAttachments>
              {(attachment) => <PromptInputAttachment data={attachment} />}
            </PromptInputAttachments>
          </PromptInputHeader>
          <PromptInputBody>
            <PromptInputTextarea
              disabled={waiting}
              placeholder={waiting ? "Waiting for your approval…" : `Ask ${assistantName}…`}
              className="min-h-12"
            />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger
                  aria-label="Add"
                  disabled={waiting}
                  className="rounded-full border"
                />
                <PromptInputActionMenuContent>
                  <PromptInputActionAddAttachments />
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
            </PromptInputTools>
            <PromptInputSubmit disabled={waiting} className="rounded-full" />
          </PromptInputFooter>
        </PromptInput>
        {waiting && (
          <KeyHints
            id={hintId}
            className="justify-center"
            hints={[
              { keys: ["Enter"], label: "Approve" },
              { keys: ["Esc"], label: "Deny" },
            ]}
          />
        )}
      </div>

      <ToolEditDialog
        request={request}
        open={dialog === "edit"}
        onOpenChange={(open) => setDialog(open ? "edit" : null)}
        onSave={(input) => settle(true, "once", input)}
        assistantName={assistantName}
      />
      <AlertDialog
        open={dialog === "clear"}
        onOpenChange={(open) => setDialog(open ? "clear" : null)}
      >
        <AlertDialogContent className="sm:max-w-md">
          <ClearChatUiArt />
          <AlertDialogHeader>
            <AlertDialogTitle>Clear this chat?</AlertDialogTitle>
            <AlertDialogDescription>
              The messages
              {waiting ? ` and the pending ${request.tool} request are` : " are"} removed.
              {keptFile && ` ${keptFile.name} stays.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ErrorText error={clear.error} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              type="button"
              className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
              disabled={clear.pending}
              onClick={() => void clearChat()}
            >
              Clear chat
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
