import { cn } from "@/lib/utils"

import { GUIDE_CATEGORIES } from "../../../shared/api/guides"
import { HelpCenterLink } from "../../../shared/lib/navigation"
import { GuideArt } from "../../../shared/ui/art/guide-art"
import { CARD, FOCUS } from "../../../shared/ui/styles"

// Copyright (c) 2026 AuthUI · shared file 0a1fa7a7 · MIT License · https://authui.pro/license

/** Every guide category as a card. */
export function GuideCategories() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {GUIDE_CATEGORIES.map((category) => (
        <li key={category.id}>
          <HelpCenterLink
            href={category.href}
            className={cn(
              CARD,
              FOCUS,
              "hover:border-primary/40 grid h-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 p-3.5 transition-colors",
            )}
          >
            <GuideArt category={category.icon} className="-my-1 -ml-1" />
            <span>
              <span className="block text-sm font-semibold">{category.title}</span>
              <span className="text-muted-foreground mt-0.5 block text-[13px]">
                {category.description}
              </span>
            </span>
            <span className="bg-muted text-foreground/70 mt-0.5 rounded-full px-2 text-xs tabular-nums">
              {category.count}
              <span className="sr-only"> guides</span>
            </span>
          </HelpCenterLink>
        </li>
      ))}
    </ul>
  )
}
