"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { UploadIcon, Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import { ErrorText } from "../teams-kit/error-text"
import { OrgAvatar } from "../teams-kit/org-avatar"
import type { OrgTone } from "../teams-kit/types"
import { useTeamsAction, type TeamsResult } from "../teams-kit/use-teams-action"
import { showLogoRemovedToast, showLogoUpdatedToast } from "./profile-toasts"

// Copyright (c) 2026 AuthUI · shared file da293cda · MIT License · https://authui.pro/license

/** The logo callbacks a profile block takes. */
export interface LogoCallbacks {
  /** Uploads a new logo on your backend (PNG, JPG or SVG up to 2 MB). Without it, no Replace. */
  onLogoChange?: (file: File) => TeamsResult
  /** Removes the logo (the letter tile shows). Without it, no Remove. */
  onLogoRemove?: () => TeamsResult
  /** Undo in the "Logo removed" toast: puts the old logo back. Without it, no Undo. */
  onLogoRestore?: () => TeamsResult
}

const TYPES = ["image/png", "image/jpeg", "image/svg+xml"]
const MAX_BYTES = 2 * 1024 * 1024

/** "6 KB", "1.2 MB". */
function sizeOf(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/**
 * The logo the profile shows: the organization's, or the one just uploaded (a local preview
 * until your page reloads it), or none after Remove. Opens and closes the Replace dialog,
 * removes with a toast whose Undo restores.
 */
export function useLogo(
  organization: { name: string; logoUrl?: string | null },
  { onLogoChange, onLogoRemove, onLogoRestore }: LogoCallbacks,
) {
  const [logoUrl, setLogoUrl] = useState(organization.logoUrl ?? null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const action = useTeamsAction()
  const previews = useRef<string[]>([])
  useEffect(() => () => previews.current.forEach((url) => URL.revokeObjectURL(url)), [])

  async function save(file: File) {
    if (!onLogoChange) return false
    if (!(await action.run(() => onLogoChange(file)))) return false
    const url = URL.createObjectURL(file)
    previews.current.push(url)
    setLogoUrl(url)
    setDialogOpen(false)
    showLogoUpdatedToast()
    return true
  }

  async function remove() {
    if (!onLogoRemove) return
    const before = logoUrl
    if (!(await action.run(onLogoRemove))) return
    setLogoUrl(null)
    showLogoRemovedToast(
      organization.name,
      onLogoRestore &&
        (() => {
          void action.run(onLogoRestore).then((ok) => {
            if (ok) {
              setLogoUrl(before)
              showLogoUpdatedToast()
            }
          })
        }),
    )
  }

  return {
    logoUrl,
    dialogOpen,
    setDialogOpen,
    save,
    remove,
    pending: action.pending,
    error: action.error,
    canReplace: onLogoChange !== undefined,
    canRemove: onLogoRemove !== undefined && logoUrl !== null,
  }
}

export type LogoState = ReturnType<typeof useLogo>

/** Tile + Replace + Remove (+ a hint under the buttons). */
export function LogoPicker({
  organization,
  logo,
  hint,
  disabled = false,
  className,
}: {
  organization: { name: string; tone?: OrgTone }
  logo: LogoState
  hint?: ReactNode
  disabled?: boolean
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-4", className)}>
      <OrgAvatar org={{ ...organization, logoUrl: logo.logoUrl }} size="xl" />
      <div className="grid min-w-0 gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          {logo.canReplace && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || logo.pending}
              onClick={() => logo.setDialogOpen(true)}
            >
              <UploadIcon />
              Replace
            </Button>
          )}
          {logo.canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || logo.pending}
              onClick={() => void logo.remove()}
            >
              Remove
            </Button>
          )}
        </div>
        {hint && <p className="text-muted-foreground m-0 text-[13px]">{hint}</p>}
        {!logo.dialogOpen && <ErrorText error={logo.error} />}
      </div>
    </div>
  )
}

/**
 * "Replace logo": pick a PNG, JPG or SVG up to 2 MB (checked here), see it on the tile with its
 * name and size, Save logo calls `onLogoChange` (the dialog stays open on an error).
 */
export function LogoDialog({
  organization,
  logo,
}: {
  organization: { name: string; tone?: OrgTone }
  logo: LogoState
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  function pick(next: File | undefined) {
    if (!next) return
    if (!TYPES.includes(next.type)) return setProblem("Choose a PNG, JPG or SVG file.")
    if (next.size > MAX_BYTES) return setProblem("Choose a file up to 2 MB.")
    setProblem(null)
    setFile(next)
    setPreview(URL.createObjectURL(next))
  }

  function close(open: boolean) {
    if (open || logo.pending) return
    logo.setDialogOpen(false)
    setFile(null)
    setPreview(null)
    setProblem(null)
  }

  return (
    <Dialog open={logo.dialogOpen} onOpenChange={close}>
      <DialogContent className="gap-6 sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>Replace logo</DialogTitle>
          <DialogDescription>PNG, JPG or SVG up to 2 MB, at least 256 × 256 px.</DialogDescription>
        </DialogHeader>
        <div className="flex min-w-0 items-center gap-4">
          <OrgAvatar org={{ ...organization, logoUrl: preview ?? logo.logoUrl }} size="xl" />
          <div className="grid min-w-0 gap-1">
            {file ? (
              <span className="truncate text-sm">
                {file.name} · {sizeOf(file.size)}
              </span>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                disabled={logo.pending}
                onClick={() => input.current?.click()}
              >
                Choose file…
              </Button>
            )}
            <span className="text-muted-foreground text-[13px]">
              Shown in the sidebar, invitations and emails
            </span>
          </div>
          <input
            ref={input}
            id={`${id}-file`}
            type="file"
            accept={TYPES.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-label="Logo file"
            onChange={(event) => {
              pick(event.target.files?.[0])
              event.target.value = ""
            }}
          />
        </div>
        <ErrorText error={problem ?? logo.error} />
        <DialogFooter className="sm:flex-wrap sm:items-center">
          {file && (
            <Button
              type="button"
              variant="link"
              className="text-foreground h-auto px-0 underline underline-offset-4 max-sm:order-last sm:mr-auto"
              disabled={logo.pending}
              onClick={() => input.current?.click()}
            >
              Choose another
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={logo.pending}
            onClick={() => close(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!file || logo.pending}
            onClick={() => {
              if (file)
                void logo.save(file).then((ok) => {
                  if (ok) {
                    setFile(null)
                    setPreview(null)
                  }
                })
            }}
          >
            {logo.pending && (
              <Loader2Icon className="animate-spin" />
            )}
            Save logo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
