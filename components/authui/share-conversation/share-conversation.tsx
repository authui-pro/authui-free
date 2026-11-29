"use client"

import { useId, useState, type ReactNode } from "react"
import { Message, MessageContent } from "@/components/ai-elements/message"
import { LinkIcon, EyeIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction } from "../ai-kit/use-ai-action"
import type { AiResult } from "../ai-kit/use-ai-action"
import { LinkCutUiArt } from "../illustrations/link-cut-ui-art"
import { PrivateAgainUiArt } from "../illustrations/private-again-ui-art"
import { useControllable } from "./share"
import type { ShareSettings } from "./share"
import { accessLabel } from "./share"
import { linkCode } from "./share"
import { EXPIRY_OPTIONS, expiryDate, formatDay, type ShareExpiry } from "./share"
import { formatDate } from "./share"
import type { SharePreview } from "./share"
import { CopyLinkBar } from "./share-parts"
import { RedactedText } from "./share-parts"
import { RevokeLinkDialog } from "./share-parts"

// Copyright (c) 2026 AuthUI · share-conversation 1.0.0 · MIT License · https://authui.pro/license

/**
 * Where sharing is: the dialog closed (a Share button), its settings, the revoke confirmation,
 * "private again" after revoking, or the new link after sharing again.
 */
export type ShareView = "closed" | "settings" | "revoke" | "revoked" | "reshared"

export interface ShareConversationProps {
  /** The chat's title: Share "Q4 churn analysis". */
  chatTitle: string
  /** The link of the snapshot. */
  url: string
  /** Saves changed settings on the link. Return an `AiError` (or throw) to undo the change. */
  onSettingsChange: (settings: ShareSettings) => AiResult
  defaultSettings?: Partial<ShareSettings>
  /** Turns the link off. */
  onRevoke: () => AiResult
  /** Makes a new link after revoking; returns its URL. */
  onShareAgain: () => AiResult<string>
  /** Opens the list of every shared chat; leave out to hide the link. */
  onManageLinks?: () => void
  /** Your organization's name, for the "members only" choice. */
  orgName?: string
  /** When the link was made (ISO date): expiry dates count from it. Default today. */
  sharedAt?: string | Date
  /** What viewers see: the snapshot's messages, with `[placeholders]` for hidden data. */
  preview?: SharePreview
  /** Where sharing is (controlled); leave out to let the block keep it. */
  view?: ShareView
  defaultView?: ShareView
  onViewChange?: (view: ShareView) => void
  /** The Share button's own content. */
  trigger?: ReactNode
  className?: string
}

const DEFAULTS: ShareSettings = { access: "organization", redact: true, expiry: "30d" }

/**
 * A "Share chat" dialog for an AI conversation
 * : who can view (anyone with the link, or your organization)
 * , a "Hide personal data" switch
 * , when the link expires
 * , a preview of the snapshot viewers see
 * and the link with Copy
 * . Revoke link… asks first, then says the chat is private again and offers a new link
 * . Settings save through `onSettingsChange`.
 */
export function ShareConversation({
  chatTitle,
  url: initialUrl,
  onSettingsChange,
  defaultSettings,
  onRevoke,
  onShareAgain,
  onManageLinks,
  orgName,
  sharedAt,
  preview,
  view: viewProp,
  defaultView = "closed",
  onViewChange,
  trigger,
  className,
}: ShareConversationProps) {
  const id = useId()
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [settings, setSettings] = useState<ShareSettings>({ ...DEFAULTS, ...defaultSettings })
  const [url, setUrl] = useState(initialUrl)
  const save = useAiAction()
  const again = useAiAction()
  const [today] = useState(() => new Date())
  const from = sharedAt ?? today

  async function change(patch: Partial<ShareSettings>) {
    const before = settings
    const next = { ...settings, ...patch }
    setSettings(next)
    if (!(await save.run(() => onSettingsChange(next)))) setSettings(before)
  }

  async function shareAgain() {
    let next: string | undefined
    const ok = await again.run(async () => {
      const result = await onShareAgain()
      if (isAiError(result)) return result
      next = result
    })
    if (ok && next) {
      setUrl(next)
      setView("reshared")
    }
  }

  const expires = expiryDate(settings.expiry, from)

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className={className}
        aria-haspopup="dialog"
        onClick={() => setView("settings")}
      >
        {trigger ?? (
          <>
            <LinkIcon />
            Share
          </>
        )}
      </Button>

      <Dialog
        open={view === "settings" || view === "revoked" || view === "reshared"}
        onOpenChange={(open) => !open && setView("closed")}
      >
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-[30rem]">
          {view === "revoked" && (
            <>
              <PrivateAgainUiArt className="mx-auto" />
              <DialogHeader className="items-center text-center">
                <DialogTitle>&ldquo;{chatTitle}&rdquo; is private again</DialogTitle>
                <DialogDescription>
                  The link {linkCode(url)} stopped working. You can share again with a new link.
                </DialogDescription>
              </DialogHeader>
              <ErrorText error={again.error} className="text-center" />
              <DialogFooter className="sm:justify-center">
                <Button
                  type="button"
                  variant="outline"
                  disabled={again.pending}
                  onClick={() => void shareAgain()}
                >
                  Share again
                </Button>
                <Button type="button" onClick={() => setView("closed")}>
                  Done
                </Button>
              </DialogFooter>
            </>
          )}
          {view === "reshared" && (
            <>
              <DialogHeader>
                <DialogTitle>New link for &ldquo;{chatTitle}&rdquo;</DialogTitle>
                <DialogDescription>
                  {accessLabel(settings.access, orgName)}
                  {" · "}
                  {expires ? `Expires ${formatDate(expires)}` : "Never expires"}
                  {". The old link stays off."}
                </DialogDescription>
              </DialogHeader>
              <CopyLinkBar url={url} />
              <DialogFooter>
                <Button type="button" onClick={() => setView("closed")}>
                  Done
                </Button>
              </DialogFooter>
            </>
          )}
          {view === "settings" && (
            <>
              <DialogHeader>
                <DialogTitle>Share &ldquo;{chatTitle}&rdquo;</DialogTitle>
                <DialogDescription>
                  Anyone you share the link with sees a snapshot up to now. Later messages stay
                  private.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                <Label id={`${id}-access`}>Who can view</Label>
                <RadioGroup
                  aria-labelledby={`${id}-access`}
                  value={settings.access}
                  onValueChange={(value) =>
                    void change({ access: value as ShareSettings["access"] })
                  }
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  {(["anyone", "organization"] as const).map((access) => (
                    <Label
                      key={access}
                      htmlFor={`${id}-${access}`}
                      className="has-data-[state=checked]:border-foreground flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal"
                    >
                      <RadioGroupItem id={`${id}-${access}`} value={access} className="mt-0.5" />
                      <span className="grid gap-0.5">
                        <span className="text-sm font-medium">{accessLabel(access, orgName)}</span>
                        <span className="text-muted-foreground text-[13px]">
                          {access === "anyone" ? "No sign-in needed" : "Members only"}
                        </span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              </div>
              <div className="grid divide-y">
                <div className="flex items-center justify-between gap-4 py-3">
                  <Label htmlFor={`${id}-redact`} className="grid gap-1 font-normal">
                    <span className="text-sm font-medium">Hide personal data</span>
                    <span className="text-muted-foreground text-[13px]">
                      Names, emails and file contents become placeholders.
                    </span>
                  </Label>
                  <Switch
                    id={`${id}-redact`}
                    checked={settings.redact}
                    onCheckedChange={(checked) => void change({ redact: checked === true })}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <Label htmlFor={`${id}-expiry`} className="grid gap-1 font-normal">
                    <span className="text-sm font-medium">
                      {expires ? "Link expires" : "Never expires"}
                    </span>
                    <span className="text-muted-foreground text-[13px]">
                      {expires
                        ? "After that, the link stops working."
                        : "The link works until you revoke it."}
                    </span>
                  </Label>
                  <Select
                    value={settings.expiry}
                    onValueChange={(value) => void change({ expiry: value as ShareExpiry })}
                  >
                    <SelectTrigger id={`${id}-expiry`} size="sm" className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      {EXPIRY_OPTIONS.map((option) => {
                        const date = expiryDate(option.id, from)
                        return (
                          <SelectItem key={option.id} value={option.id}>
                            {option.label}
                            {date && (
                              <span className="text-muted-foreground">
                                {" "}
                                · {formatDay(date, from)}
                              </span>
                            )}
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {preview && (
                <figure className="m-0 overflow-hidden rounded-lg border">
                  <figcaption className="bg-muted/50 text-muted-foreground flex items-center gap-2 border-b px-3 py-2 text-xs [&_svg]:size-3.5">
                    <EyeIcon />
                    Preview · {preview.count} messages · {preview.takenAt}
                  </figcaption>
                  <div className="grid gap-3 p-3 [&_[data-slot]]:text-[13px]">
                    {preview.messages.map((message, index) => (
                      <Message key={index} from={message.from} className="max-w-full">
                        <MessageContent className="text-[13px] group-[.is-user]:px-3 group-[.is-user]:py-2">
                          <p className="m-0">
                            <RedactedText
                              text={
                                settings.redact ? (message.redacted ?? message.text) : message.text
                              }
                            />
                          </p>
                        </MessageContent>
                      </Message>
                    ))}
                  </div>
                </figure>
              )}
              <div className="grid gap-2">
                <CopyLinkBar url={url} />
                {onManageLinks && (
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto w-fit p-0 text-[13px] underline underline-offset-4"
                    onClick={onManageLinks}
                  >
                    Manage all shared links
                  </Button>
                )}
              </div>
              <ErrorText error={save.error} />
              <DialogFooter className="gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setView("revoke")}
                >
                  Revoke link…
                </Button>
                <Button type="button" onClick={() => setView("closed")}>
                  Done
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <RevokeLinkDialog
        open={view === "revoke"}
        art={<LinkCutUiArt className="mx-auto" />}
        title="Revoke this link?"
        description={
          <>
            Anyone opening {url} will see &ldquo;This chat is no longer shared&rdquo;. &ldquo;
            {chatTitle}&rdquo; stays in your history.
          </>
        }
        onCancel={() => setView("settings")}
        onRevoke={onRevoke}
        onRevoked={() => setView("revoked")}
      />
    </>
  )
}
