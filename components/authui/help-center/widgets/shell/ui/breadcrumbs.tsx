import { Fragment } from "react"

import {
  HELP_CENTER_PAGES,
  helpCenterPage,
  type HelpCenterPage,
} from "../../../shared/config/routes"
import { HelpCenterLink } from "../../../shared/lib/navigation"
import { ChevronRightGlyph } from "../../../shared/ui/icons"

// Copyright (c) 2026 AuthUI · shared file b1aa9ea3 · MIT License · https://authui.pro/license

export function Breadcrumbs({ page, crumb }: { page: HelpCenterPage; crumb?: string }) {
  const info = helpCenterPage(page)
  const trail = [
    { label: "Support", href: HELP_CENTER_PAGES.overview.href },
    ...(info.crumbs ?? []).map((id) => {
      const parent = helpCenterPage(id)
      return { label: parent.crumb ?? parent.title, href: parent.href }
    }),
  ]
  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 pl-5 md:block">
      <ol className="text-muted-foreground flex min-w-0 items-center gap-1.5">
        {trail.map((crumb) => (
          <Fragment key={crumb.href}>
            <li className="shrink-0">
              <HelpCenterLink href={crumb.href} className="hover:text-foreground">
                {crumb.label}
              </HelpCenterLink>
            </li>
            <li aria-hidden="true" className="shrink-0">
              <ChevronRightGlyph className="size-3.5" />
            </li>
          </Fragment>
        ))}
        <li className="min-w-0">
          <span aria-current="page" className="text-foreground block truncate font-medium">
            {crumb ?? info.crumb ?? info.title}
          </span>
        </li>
      </ol>
    </nav>
  )
}
