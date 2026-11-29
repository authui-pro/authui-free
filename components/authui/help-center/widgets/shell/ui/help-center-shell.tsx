"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"

import { MenuIcon } from "lucide-react"
import { Kbd } from "@/components/ui/kbd"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

import {
  HELP_CENTER_PAGES,
  HELP_CENTER_SEARCH,
  helpCenterPage,
  type HelpCenterPage,
} from "../../../shared/config/routes"
import { HelpCenterLink, useHelpCenterNavigate } from "../../../shared/lib/navigation"
import { CloseGlyph, SearchGlyph } from "../../../shared/ui/icons"
import { AccountMenu } from "./account-menu"
import { Breadcrumbs } from "./breadcrumbs"
import { ICON_BUTTON } from "./icon-button"
import { NotificationsBell } from "./notifications-bell"
import { PlanStrip } from "./plan-strip"
import { SidebarBody } from "./sidebar"

// Copyright (c) 2026 AuthUI · shared file bf21a007 · MIT License · https://authui.pro/license

/** The AuthUI mark standing in for your logo. */
function Logo() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-foreground size-7 shrink-0"
    >
      <rect x="3" y="3" width="26" height="26" rx="7.5" strokeWidth="2.4" />
      <path d="M11 21 L16 10.5 L21 21" strokeWidth="2.6" />
    </svg>
  )
}

function subscribeNever() {
  return () => {}
}

function isApple() {
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
}

/** "⌘K" on Apple devices (and before hydration), "Ctrl K" elsewhere. */
function SearchShortcut() {
  const apple = useSyncExternalStore(subscribeNever, isApple, () => true)
  return <Kbd className="text-foreground/70">{apple ? "⌘K" : "Ctrl K"}</Kbd>
}

/** The page shown last in this document: a different one may take focus, the first one doesn't. */
let shownPage: HelpCenterPage | undefined

/**
 * The Help Center frame around every page: plan strip, header (logo, breadcrumbs, search ⌘K,
 * notifications, account), the sidebar (a sheet below `md`) with `page` highlighted. `crumb` is
 * the last breadcrumb when the page shows one record ("#4807"); else the page's own. The workspace
 * comes from `HelpCenterSession` (entities/workspace), if your layout has one.
 */
export function HelpCenterShell({
  page,
  crumb,
  children,
}: {
  page: HelpCenterPage
  crumb?: string
  children: ReactNode
}) {
  const navigate = useHelpCenterNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const active = helpCenterPage(page).nav
  const searchHref = HELP_CENTER_SEARCH
  const mainRef = useRef<HTMLElement>(null)

  // A new page: when the control that led here is gone (a link in the closed phone menu), focus
  // would fall to <body>; start from the page instead. Not on the first page load.
  useEffect(() => {
    const previous = shownPage
    shownPage = page
    if (previous === undefined || previous === page) return
    let frame = 0
    const timer = setTimeout(() => {
      frame = requestAnimationFrame(() => {
        if (document.activeElement === document.body)
          mainRef.current?.focus({ preventScroll: true })
      })
    })
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [page])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        navigate(searchHref)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [navigate, searchHref])

  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col text-sm">
      <a
        href="#help-center-main"
        className="bg-background focus-visible:ring-ring/50 sr-only z-50 rounded-md px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus-visible:ring-3"
      >
        Skip to content
      </a>
      <PlanStrip />
      <header className="bg-background sticky top-0 z-30 flex h-14 items-center border-b">
        <div className="md:bg-muted/50 flex h-full shrink-0 items-center gap-1 pl-3 md:w-58 md:justify-between md:border-r md:pr-2.5 md:pl-4">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger aria-label="Open menu" className={cn(ICON_BUTTON, "md:hidden")}>
              <MenuIcon />
            </SheetTrigger>
            <SheetContent
              side="left"
              showCloseButton={false}
              className="bg-background w-72 gap-0 overflow-y-auto p-0"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b pr-2 pl-4">
                <SheetTitle className="text-base font-semibold">Support menu</SheetTitle>
                <SheetClose aria-label="Close menu" className={ICON_BUTTON}>
                  <CloseGlyph />
                </SheetClose>
              </div>
              <SheetDescription className="sr-only">Help Center pages</SheetDescription>
              <SidebarBody active={active} onNavigate={() => setMenuOpen(false)} />
            </SheetContent>
          </Sheet>
          <HelpCenterLink
            href={HELP_CENTER_PAGES.overview.href}
            className="focus-visible:ring-ring/50 flex items-center gap-2.5 rounded-md font-semibold whitespace-nowrap outline-none focus-visible:ring-3"
          >
            <Logo />
            <span className="text-base tracking-tight">AuthUI</span>
            <span aria-hidden="true" className="text-border text-base font-normal">
              /
            </span>
            <span className="text-muted-foreground font-medium">Support</span>
          </HelpCenterLink>
        </div>
        <Breadcrumbs page={page} crumb={crumb} />
        <div className="ml-auto flex items-center gap-2 pr-3 md:pr-5">
          <HelpCenterLink
            href={searchHref}
            className="bg-card text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 hidden h-8 items-center gap-2 rounded-lg border pr-1.5 pl-2.5 whitespace-nowrap outline-none focus-visible:ring-3 sm:flex [&>svg]:size-4"
          >
            <SearchGlyph />
            Search
            <SearchShortcut />
          </HelpCenterLink>
          <HelpCenterLink
            href={searchHref}
            aria-label="Search"
            className={cn(ICON_BUTTON, "sm:hidden")}
          >
            <SearchGlyph />
          </HelpCenterLink>
          <NotificationsBell />
          <AccountMenu />
        </div>
      </header>
      <div className="flex-1 md:grid md:grid-cols-[232px_minmax(0,1fr)]">
        <div className="bg-muted/50 hidden border-r md:block">
          <div className="sticky top-14 max-h-[calc(100svh-3.5rem)] overflow-y-auto">
            <SidebarBody active={active} dense />
          </div>
        </div>
        <main
          ref={mainRef}
          id="help-center-main"
          tabIndex={-1}
          className="min-w-0 px-4 pt-4 pb-24 outline-none md:px-6 md:pt-6"
        >
          <div className="mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)] content-start gap-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
