"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"

import {
  CATEGORY_INFO,
  CategoryIcon,
  type Consent,
  type CookieCategory,
  type CookieTable,
} from "./consent"
import { CookieList } from "./cookie-list"

// Copyright (c) 2026 AuthUI · cookie-consent 1.0.0 · MIT License · https://authui.pro/license

const MULTIPLE = { type: "multiple", multiple: true } as const

/** Every category with its switch (and its cookies), Reject all, Accept all, Save choices. */
export function CookieDialog(props: {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: readonly CookieCategory[]
  value: Consent
  onValueChange: (value: Consent) => void
  cookies?: CookieTable
  siteName: string
  pending: boolean
  onDecide: (method: "accept-all" | "reject-all" | "custom") => void
}) {
  const { open, onOpenChange, categories, value, onValueChange, siteName, pending, onDecide } =
    props
  const rows: readonly (CookieCategory | "necessary")[] = ["necessary", ...categories]
  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cookie preferences</DialogTitle>
          <DialogDescription>
            Choose which cookies {siteName} may use. You can change this any time from Cookie
            settings in the footer.
          </DialogDescription>
        </DialogHeader>
        <Accordion {...MULTIPLE} className="max-h-[50vh] overflow-y-auto rounded-lg border px-3">
          {rows.map((category) => {
            const list = props.cookies?.[category] ?? []
            return (
              <AccordionItem key={category} value={category}>
                <div className="flex items-center gap-3">
                  <CategoryIcon
                    category={category}
                    className="text-muted-foreground size-4 flex-none"
                  />
                  <AccordionTrigger className="flex-1">
                    <span className="grid gap-0.5 text-left">
                      <span>{CATEGORY_INFO[category].label}</span>
                      <span className="text-muted-foreground text-xs font-normal">
                        {CATEGORY_INFO[category].description}
                      </span>
                    </span>
                  </AccordionTrigger>
                  {category === "necessary" ? (
                    <Badge variant="secondary">Always on</Badge>
                  ) : (
                    <Switch
                      aria-label={CATEGORY_INFO[category].label}
                      checked={value[category]}
                      disabled={pending}
                      onCheckedChange={(checked) =>
                        onValueChange({ ...value, [category]: checked })
                      }
                    />
                  )}
                </div>
                <AccordionContent>
                  {list.length > 0 ? (
                    <CookieList cookies={list} />
                  ) : (
                    <p className="text-muted-foreground text-xs">
                      No cookies in this category yet.
                    </p>
                  )}
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
        <DialogFooter className="sm:justify-between">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onDecide("reject-all")}
            >
              Reject all
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onDecide("accept-all")}
            >
              Accept all
            </Button>
          </div>
          <Button type="button" disabled={pending} onClick={() => onDecide("custom")}>
            {pending ? "Saving…" : "Save choices"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
