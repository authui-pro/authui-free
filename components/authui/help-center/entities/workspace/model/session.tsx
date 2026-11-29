"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { CURRENT_WORKSPACE, WORKSPACES, type Workspace } from "../../../shared/api/workspaces"

// Copyright (c) 2026 AuthUI · shared file 92310ff1 · MIT License · https://authui.pro/license

/** The workspace the help center shows, the user's workspaces, and how to switch. */
export interface HelpCenterWorkspace {
  workspace: Workspace
  workspaces: readonly Workspace[]
  switchWorkspace: (id: string) => void
}

const SessionContext = createContext<HelpCenterWorkspace | null>(null)

/**
 * Who is signed in where: the workspace every page reads (plan strip, switcher, priorities, "Send
 * from"). Put it in your layout around the pages, with the user's workspaces and the current one
 * from your backend, and save a switch in `onSwitch` (a cookie, the session). Without it, pages
 * share one in-memory switch that a page load resets.
 */
export function HelpCenterSession({
  workspaces = WORKSPACES,
  initial = CURRENT_WORKSPACE.id,
  onSwitch,
  children,
}: {
  workspaces?: readonly Workspace[]
  initial?: string
  onSwitch?: (workspace: Workspace) => void
  children: ReactNode
}) {
  const [current, setCurrent] = useState(initial)
  const switchWorkspace = useCallback(
    (id: string) => {
      const next = workspaces.find((w) => w.id === id)
      if (!next) return
      setCurrent(id)
      onSwitch?.(next)
    },
    [workspaces, onSwitch],
  )
  const value = useMemo(
    () => ({
      workspace: workspaces.find((w) => w.id === current) ?? workspaces[0] ?? CURRENT_WORKSPACE,
      workspaces,
      switchWorkspace,
    }),
    [workspaces, current, switchWorkspace],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

/** Without a `HelpCenterSession`: one switch for the whole page, kept until it reloads. */
let fallbackId = CURRENT_WORKSPACE.id
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function switchFallback(id: string) {
  if (!WORKSPACES.some((w) => w.id === id) || id === fallbackId) return
  fallbackId = id
  listeners.forEach((listener) => listener())
}

/** The workspace shown now, the user's workspaces and `switchWorkspace(id)`. */
export function useHelpCenterWorkspace(): HelpCenterWorkspace {
  const session = useContext(SessionContext)
  const id = useSyncExternalStore(
    subscribe,
    () => fallbackId,
    () => CURRENT_WORKSPACE.id,
  )
  if (session) return session
  return {
    workspace: WORKSPACES.find((w) => w.id === id) ?? CURRENT_WORKSPACE,
    workspaces: WORKSPACES,
    switchWorkspace: switchFallback,
  }
}
