"use client"

import { useState } from "react"

import { CheckIcon, CopyIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

// Copyright (c) 2026 AuthUI · copy-button 1.0.0 · MIT License · https://authui.pro/license

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      size="icon"
      variant="ghost"
      aria-label="Copy"
      onClick={async () => {
        await navigator.clipboard.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? (
        <CheckIcon />
      ) : (
        <CopyIcon />
      )}
    </Button>
  )
}
