"use client"

import { createContext, useContext, type ComponentProps, type ReactNode } from "react"

// Copyright (c) 2026 AuthUI · shared file 854d4883 · MIT License · https://authui.pro/license

/** An in-app link: a plain `<a>`. Swap it for your router's Link (Next: `next/link`). */
export function HelpCenterLink(props: ComponentProps<"a">) {
  return <a {...props} />
}

function assign(href: string) {
  window.location.assign(href)
}

const NavigateContext = createContext<(href: string) => void>(assign)

/**
 * How the help center goes to a page from code (menu items, the ⌘K shortcut, a sent request).
 * Without it, a full page load. With a router, pass its navigation (Next:
 * `<HelpCenterNavigation navigate={useRouter().push}>` in a client layout).
 */
export function HelpCenterNavigation({
  navigate,
  children,
}: {
  navigate: (href: string) => void
  children: ReactNode
}) {
  return <NavigateContext.Provider value={navigate}>{children}</NavigateContext.Provider>
}

/** Goes to `href` from code, the way `HelpCenterNavigation` says (a page load by default). */
export function useHelpCenterNavigate(): (href: string) => void {
  return useContext(NavigateContext)
}
