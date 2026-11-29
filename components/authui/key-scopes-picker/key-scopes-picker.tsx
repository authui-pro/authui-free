"use client"

import { useState } from "react"

import { CheckIcon, XIcon, InfoIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { ScopeRowsUiArt } from "../illustrations/scope-rows-ui-art"
import { InlineCode } from "../api-kit/status-badge"
import type { ApiScope, KeyScopes } from "../api-kit/types"
import { ScopeMatrix } from "../api-keys-kit/scope-matrix"
import {
  accessScopes,
  KEY_RESOURCES,
  scopeCount,
} from "../api-keys-kit/scopes"

// Copyright (c) 2026 AuthUI · key-scopes-picker 1.0.0 · MIT License · https://authui.pro/license

export interface KeyScopesPickerProps {
  /** The key's scopes (controlled); leave out with `defaultValue` to keep them here. */
  value?: KeyScopes
  defaultValue?: KeyScopes
  onChange?: (scopes: KeyScopes) => void
  /** The resources of your API (default `KEY_RESOURCES`). */
  resources?: readonly ApiScope[]
  title?: string
  description?: string
  /** The search typed in at first. */
  defaultQuery?: string
  disabled?: boolean
  className?: string
}

const CHECK = (
  <CheckIcon className="mt-0.5 size-4 flex-none text-emerald-700 dark:text-emerald-400" />
)

/**
 * What an API key may do, resource by resource: Read and Write checkboxes (Write includes Read;
 * a read-only resource says so), a search that marks its matches, Full access / Read-only
 * shortcuts and a panel that says in plain words what the key can do, with the scope ids.
 */
export function KeyScopesPicker({
  resources = KEY_RESOURCES,
  title = "Choose access",
  description = "Write includes read.",
  disabled = false,
  className,
  ...props
}: KeyScopesPickerProps) {
  const [own, setOwn] = useState<KeyScopes>(
    () => props.defaultValue ?? accessScopes("read", resources),
  )
  const scopes = props.value ?? own
  const change = (next: KeyScopes) => {
    setOwn(next)
    props.onChange?.(next)
  }
  const levelOf = (resource: ApiScope) => scopes[resource.id] ?? "none"
  const granted = resources.filter((resource) => levelOf(resource) !== "none")
  const left = resources.filter((resource) => levelOf(resource) === "none")

  return (
    <section
      className={cn(
        "bg-card text-card-foreground grid w-full max-w-[720px] items-start overflow-hidden rounded-xl border text-sm shadow-xs",
        "sm:grid-cols-[minmax(0,1fr)_280px]",
        className,
      )}
    >
      <div className="grid min-w-0 content-start">
        <header className="grid gap-1 px-6 pt-6 pb-4">
          <h2 className="text-base leading-snug font-semibold">{title}</h2>
          <p className="text-muted-foreground">{description}</p>
        </header>
        <ScopeMatrix
          value={scopes}
          onChange={change}
          resources={resources}
          search
          defaultQuery={props.defaultQuery}
          disabled={disabled}
          inset="card"
        />
      </div>
      <aside
        aria-label="Summary"
        className="bg-muted/50 grid content-start gap-4 self-stretch border-t p-6 sm:border-t-0 sm:border-l"
      >
        <ScopeRowsUiArt className="max-w-full justify-self-center" />
        <h3 className="text-sm font-semibold">This key can</h3>
        <ul className="grid gap-3 text-[13.5px]">
          {granted.map((resource) => {
            const write = levelOf(resource) === "write"
            return (
              <li key={resource.id} className="grid grid-cols-[16px_1fr] gap-x-2 gap-y-0.5">
                {CHECK}
                <span>
                  {write ? "Read and change" : "Read"} {resource.label.toLowerCase()}
                </span>
                <InlineCode className="col-start-2 justify-self-start">
                  {resource.id}:{write ? "write" : "read"}
                </InlineCode>
              </li>
            )
          })}
          {left.length > 0 && (
            <li className="text-muted-foreground grid grid-cols-[16px_1fr] gap-x-2">
              <XIcon className="mt-0.5 size-4 flex-none" />
              <span>
                {granted.length === 0
                  ? "Nothing yet: tick Read or Write"
                  : `Nothing else: ${left.map((resource) => resource.label.toLowerCase()).join(", ")}`}
              </span>
            </li>
          )}
        </ul>
        <p className="bg-card text-muted-foreground flex gap-2 rounded-lg border p-3 text-[13px] leading-[1.45]">
          <InfoIcon className="mt-0.5 size-4 flex-none" />
          <span>
            {scopeCount(scopes, resources)} of {resources.length} resources. Narrow keys limit the
            damage if one leaks.
          </span>
        </p>
      </aside>
    </section>
  )
}
