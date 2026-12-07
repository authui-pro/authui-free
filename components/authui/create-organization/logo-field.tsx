"use client"

import { useRef, useState } from "react"

import { ImageIcon, UploadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

import { formatFileSize, LOGO_TYPES, logoProblem } from "./create-organization-data"

// Copyright (c) 2026 AuthUI · shared file 9b90418f · MIT License · https://authui.pro/license

/**
 * A logo picker: an empty tile with Upload, then the picked image with its name and size,
 * Replace and Remove; a file that isn't PNG, JPG or SVG up to 2 MB shows why and "Upload
 * again". The file goes to `onChange` (null when removed); upload it with the rest. `label`
 * adds "Logo · Optional" above it.
 */
export function LogoField({
  id,
  defaultFile = null,
  onChange,
  label = true,
  hint = "PNG, JPG or SVG up to 2 MB, at least 256 × 256 px.",
  disabled = false,
}: {
  id: string
  defaultFile?: File | null
  onChange: (file: File | null) => void
  label?: boolean
  hint?: string
  disabled?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const [logo, setLogo] = useState(() =>
    defaultFile ? { file: defaultFile, url: URL.createObjectURL(defaultFile) } : null,
  )
  const [problem, setProblem] = useState<string | null>(null)

  function pick(file: File | undefined) {
    if (!file) return
    const why = logoProblem(file)
    if (logo) URL.revokeObjectURL(logo.url)
    if (why) {
      setLogo(null)
      setProblem(why)
      onChange(null)
      return
    }
    setProblem(null)
    setLogo({ file, url: URL.createObjectURL(file) })
    onChange(file)
  }

  function remove() {
    if (logo) URL.revokeObjectURL(logo.url)
    setLogo(null)
    setProblem(null)
    onChange(null)
  }

  return (
    <div className="grid gap-2">
      {label && (
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={id} className="text-sm font-medium">
            Logo
          </label>
          <span className="text-muted-foreground text-sm">Optional</span>
        </div>
      )}
      <input
        ref={input}
        id={id}
        type="file"
        accept={LOGO_TYPES.join(",")}
        disabled={disabled}
        className="sr-only"
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          pick(event.target.files?.[0])
          event.target.value = ""
        }}
      />
      <div className="flex items-center gap-4">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local preview of the picked file
          <img
            src={logo.url}
            alt="Logo preview"
            className="bg-muted size-14 flex-none rounded-xl border object-contain"
          />
        ) : (
          <span
            aria-hidden="true"
            className="border-input bg-muted/50 text-muted-foreground grid size-14 flex-none place-items-center rounded-xl border border-dashed [&_svg]:size-5"
          >
            <ImageIcon />
          </span>
        )}
        <div className="grid min-w-0 gap-1.5">
          {logo && (
            <span className="truncate text-sm">
              {logo.file.name} · {formatFileSize(logo.file.size)}
            </span>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => input.current?.click()}
            >
              <UploadIcon />
              {logo ? "Replace" : problem ? "Upload again" : "Upload"}
            </Button>
            {logo && (
              <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={remove}>
                Remove
              </Button>
            )}
          </div>
          {problem ? (
            <p id={`${id}-hint`} role="alert" className="text-destructive m-0 text-[13px]">
              {problem}
            </p>
          ) : (
            !logo && (
              <p id={`${id}-hint`} className="text-muted-foreground m-0 text-[13px]">
                {hint}
              </p>
            )
          )}
        </div>
      </div>
    </div>
  )
}
