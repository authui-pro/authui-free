"use client"

import { Button } from "@/components/ui/button"

import { PROVIDER_LABELS, ProviderIcon, type OAuthProvider } from "./provider-icons"

// Copyright (c) 2026 AuthUI · shared file fc62d00d · MIT License · https://authui.pro/license

/**
 * One button per provider (two or four in a grid, one or three in a column), then "or" before
 * the email form.
 */
export function OAuthButtons<Provider extends OAuthProvider>({
  providers,
  onOAuth,
  verb = "Continue",
  divider = true,
}: {
  /** The providers shown, in order. */
  providers: readonly Provider[]
  onOAuth: (provider: Provider) => void
  /** "Continue with Google", "Sign up with Google", "Join with Google". */
  verb?: string
  divider?: boolean
}) {
  const grid = providers.length % 2 === 0
  return (
    <>
      <div className={grid ? "grid grid-cols-2 gap-2" : "grid gap-2"}>
        {providers.map((provider) => (
          <Button key={provider} type="button" variant="outline" onClick={() => onOAuth(provider)}>
            <ProviderIcon provider={provider} className="size-4" />
            {grid ? PROVIDER_LABELS[provider] : `${verb} with ${PROVIDER_LABELS[provider]}`}
          </Button>
        ))}
      </div>
      {divider && (
        <div className="text-muted-foreground flex items-center gap-3 text-xs uppercase">
          <span className="bg-border h-px flex-1" />
          or
          <span className="bg-border h-px flex-1" />
        </div>
      )}
    </>
  )
}
