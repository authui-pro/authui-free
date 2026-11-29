"use client"

import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { toast } from "sonner"

import { ArrowRightIcon, LockIcon, DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Toaster } from "@/components/ui/sonner"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { isAiError } from "../ai-kit/ai-error"
import { ErrorText } from "../ai-kit/error-text"
import { useAiAction, type AiResult } from "../ai-kit/use-ai-action"
import { CreditCoinsGlassArt } from "../illustrations/credit-coins-glass-art"
import { CreditsWalletGlassArt } from "../illustrations/credits-wallet-glass-art"
import { ReceiptsEmptyGlassArt } from "../illustrations/receipts-empty-glass-art"
import { balanceTotal, formatCredits, type CreditBalance, type CreditReceipt } from "./credits"
import { CREDIT_PACKS, type CreditPack } from "./credits"
import { formatUsd } from "./credits"
import { CreditsNote } from "./credits-parts"
import { CardRow, CreditsAdded, SummaryBox } from "./credits-parts"
import type { SummaryRow } from "./credits-parts"
import { PackRadioCards } from "./credits-parts"
import type { AutoTopUp } from "./credits"
import { signedCredits, type CreditHistoryRow } from "./credits"

// Copyright (c) 2026 AuthUI · ai-credits-balance 1.0.0 · MIT License · https://authui.pro/license

/**
 * What the card shows: the overview, the pay dialog for a pack, "credits added" in place of the
 * overview, the auto top-up settings dialog, or the receipts sheet.
 */
export type CreditsView = "overview" | "buy" | "paid" | "auto" | "receipts"

export interface AiCreditsBalanceProps {
  /** The workspace's credits by kind. Purchases made in this card are added on top. */
  balance: CreditBalance
  /** Under the title: what credits pay for. */
  description?: ReactNode
  /** When the plan credits reset ("Dec 1, 2026"). */
  planResetsOn?: string
  /** When the bonus credits expire ("Feb 22, 2027"). */
  bonusExpiresOn?: string
  /** When credits bought today expire ("Nov 28, 2027"). */
  purchasedExpireOn?: string
  /** The packs on sale; default `CREDIT_PACKS`. */
  packs?: readonly CreditPack[]
  /** The saved card, as you show it. */
  card?: string
  /** Charges the card for a pack. Resolve with the receipt, or return an `AiError` (or throw). */
  onBuy: (pack: CreditPack) => AiResult<CreditReceipt>
  /** The pack the pay dialog is for (with `view: "buy"`). */
  defaultPackId?: string
  /** The auto top-up setting; default on, below 100 credits, the smallest pack. */
  autoTopUp?: AutoTopUp
  /** Saves the auto top-up setting (the switch and the settings dialog). */
  onAutoTopUpChange: (settings: AutoTopUp) => AiResult
  /** The monthly spend limit auto top-ups stop at, in dollars, and what they spent this month. */
  spendLimit?: { limit: number; spent: number }
  /** Who may change auto top-up (a line in its dialog). */
  permissionNote?: string
  /** Grants and usage, newest first (purchases made here are added on top). */
  history?: readonly CreditHistoryRow[]
  /** Earlier pack receipts, newest first. */
  receipts?: readonly CreditReceipt[]
  /** Downloads a receipt's PDF. */
  onDownloadReceipt?: (receipt: CreditReceipt) => AiResult
  /** Where receipts are sent. */
  email?: string
  /** Your workspace's name, for "One-time purchase for Example Inc.". */
  workspaceName?: string
  /** Purchases made before the card mounted (kept by the card until your data catches up). */
  defaultPurchases?: readonly CreditReceipt[]
  /** What the card shows (controlled); leave out to let the card keep it. */
  view?: CreditsView
  defaultView?: CreditsView
  onViewChange?: (view: CreditsView) => void
  className?: string
}

/** A value that is controlled when its prop is given, else kept here. */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

const THRESHOLDS = [100, 250, 500]

/**
 * shadcn/ui's sonner `Toaster`, for the "Auto top-up saved" toast: mount it once in your layout
 * (or your own `<Toaster />` if you already have one; one per app).
 */
export function CreditsToaster(props: ComponentProps<typeof Toaster>) {
  return <Toaster {...props} />
}

/** The "Auto top-up saved" toast (sonner). The card shows it after Save. */
export function showAutoTopUpSavedToast({ duration }: { duration?: number } = {}) {
  return toast.success("Auto top-up saved", { ...(duration !== undefined && { duration }) })
}

const POSITIVE = "text-emerald-700 dark:text-emerald-400"

/**
 * The workspace's AI credits: the balance
 * split into plan and bonus credits
 * , packs to buy (a pay dialog, then "credits added")
 * , an auto top-up switch with its settings
 * , the history
 * and a receipts sheet
 * . Purchases made here count at once. shadcn/ui `Card`, `Dialog`, `Sheet`, `Table`.
 */
export function AiCreditsBalance({
  balance,
  description = "Credits pay for Assistant: Atlas Mini 1, Atlas 4, Atlas Vision 4 credits per message.",
  planResetsOn,
  bonusExpiresOn,
  purchasedExpireOn,
  packs = CREDIT_PACKS,
  card = "Visa •••• 4242",
  onBuy,
  defaultPackId,
  autoTopUp,
  onAutoTopUpChange,
  spendLimit,
  permissionNote = "Only owners and admins can change this.",
  history = [],
  receipts = [],
  onDownloadReceipt,
  email,
  workspaceName,
  defaultPurchases = [],
  view: viewProp,
  defaultView = "overview",
  onViewChange,
  className,
}: AiCreditsBalanceProps) {
  const id = useId()
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [purchases, setPurchases] = useState<readonly CreditReceipt[]>(defaultPurchases)
  const [packId, setPackId] = useState(defaultPackId ?? packs[0]?.id ?? "")
  const pack = packs.find((p) => p.id === packId) ?? packs[0]
  const buy = useAiAction()
  const [settings, setSettings] = useState<AutoTopUp>(
    autoTopUp ?? { enabled: true, threshold: 100, packId: packs[0]?.id ?? "" },
  )
  const [draft, setDraft] = useState(settings)
  const toggle = useAiAction()
  const save = useAiAction()
  const autoPack = packs.find((p) => p.id === settings.packId) ?? packs[0]
  const download = useAiAction()

  const bought = purchases.reduce((sum, receipt) => sum + receipt.credits, 0)
  const current: CreditBalance = { ...balance, purchased: (balance.purchased ?? 0) + bought }
  const total = balanceTotal(current)
  const purchased = current.purchased ?? 0
  const workspace = workspaceName ? ` for ${workspaceName}` : ""
  /** A sentence's last word with its period ("Example Inc." already has one). */
  const end = workspace.endsWith(".") ? workspace : `${workspace}.`

  async function pay(chosen: CreditPack) {
    const box: { receipt?: CreditReceipt } = {}
    const ok = await buy.run(async () => {
      const result = await onBuy(chosen)
      if (isAiError(result)) return result
      box.receipt = result
    })
    if (ok && box.receipt) {
      const receipt = box.receipt
      setPurchases((list) => [receipt, ...list])
      setView("paid")
    }
  }

  function openBuy(chosen: CreditPack) {
    buy.setError(null)
    setPackId(chosen.id)
    setView("buy")
  }

  async function switchAuto(enabled: boolean) {
    const next = { ...settings, enabled }
    if (await toggle.run(() => onAutoTopUpChange(next))) setSettings(next)
  }

  async function saveAuto() {
    if (await save.run(() => onAutoTopUpChange(draft))) {
      setSettings(draft)
      setView("overview")
      showAutoTopUpSavedToast()
    }
  }

  const last = purchases[0]
  if (view === "paid" && last) {
    const breakdown: SummaryRow[] = [
      { label: "Plan credits", value: formatCredits(current.plan) },
      { label: "Bonus credits", value: formatCredits(current.bonus) },
      ...(purchased > last.credits
        ? [{ label: "Purchased before", value: formatCredits(purchased - last.credits) }]
        : []),
      { label: "Purchased today", value: formatCredits(last.credits) },
      { label: "Balance", value: formatCredits(total), total: true },
    ]
    return (
      <Card className={cn("w-full max-w-lg", className)}>
        <CardContent>
          <CreditsAdded
            art={<CreditsWalletGlassArt amount={`+${formatCredits(last.credits)}`} />}
            credits={last.credits}
            price={last.price}
            total={total}
            email={email}
            breakdown={breakdown}
            expiry={
              purchasedExpireOn
                ? `Purchased credits expire 12 months after purchase (${purchasedExpireOn}).`
                : "Purchased credits expire 12 months after purchase."
            }
            onDone={() => setView("overview")}
          />
        </CardContent>
      </Card>
    )
  }

  const rows: CreditHistoryRow[] = [
    ...purchases.map((receipt) => ({
      id: receipt.id,
      date: "Today",
      title: "Credit pack",
      detail: `${formatCredits(receipt.credits)} credits · ${receipt.card}`,
      credits: receipt.credits,
    })),
    ...history,
  ]
  const allReceipts = [...purchases, ...receipts]

  return (
    <Card className={cn("w-full", className)} aria-labelledby={`${id}-title`}>
      <CardContent className="grid gap-6">
        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-1.5">
            <h2 id={`${id}-title`} className="m-0 text-base font-semibold">
              AI credits
            </h2>
            <p className="text-muted-foreground m-0 text-sm">{description}</p>
          </div>
          <CreditCoinsGlassArt
            {...(purchases[0] && { amount: `+${formatCredits(purchases[0].credits)}` })}
            className="shrink-0 self-start [&_svg]:h-20 [&_svg]:w-40"
          />
        </div>

        <div className="grid gap-3">
          <p className="m-0 flex items-baseline gap-2">
            <span className="text-4xl font-semibold tracking-tight tabular-nums">
              {formatCredits(total)}
            </span>
            <span className="text-muted-foreground text-sm">credits available</span>
          </p>
          <div
            className="bg-muted flex h-2 gap-0.5 overflow-hidden rounded-full"
            role="img"
            aria-label={`${formatCredits(current.plan)} plan, ${formatCredits(current.bonus)} bonus${purchased ? `, ${formatCredits(purchased)} purchased` : ""} credits`}
          >
            <span className="bg-primary" style={{ flexGrow: current.plan }} />
            <span className="bg-primary/55" style={{ flexGrow: current.bonus }} />
            {purchased > 0 && (
              <span className="bg-violet-400 dark:bg-violet-500" style={{ flexGrow: purchased }} />
            )}
          </div>
          <ul className="text-muted-foreground m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[13px]">
            <li className="flex items-center gap-1.5">
              <span className="bg-primary size-2 rounded-[2px]" aria-hidden="true" />
              <strong className="text-foreground font-semibold tabular-nums">
                {formatCredits(current.plan)}
              </strong>
              plan credits{planResetsOn ? ` · reset ${planResetsOn}` : ""}
            </li>
            <li className="flex items-center gap-1.5">
              <span className="bg-primary/55 size-2 rounded-[2px]" aria-hidden="true" />
              <strong className="text-foreground font-semibold tabular-nums">
                {formatCredits(current.bonus)}
              </strong>
              bonus credits
            </li>
            {purchased > 0 && (
              <li className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-[2px] bg-violet-400 dark:bg-violet-500"
                  aria-hidden="true"
                />
                <strong className="text-foreground font-semibold tabular-nums">
                  {formatCredits(purchased)}
                </strong>
                purchased credits
              </li>
            )}
          </ul>
          <CreditsNote>
            {purchased > 0
              ? `Plan credits are used first, then bonus, then purchased.${bonusExpiresOn ? ` Bonus credits expire ${bonusExpiresOn}.` : ""} Purchased credits expire 12 months after purchase${purchasedExpireOn ? ` (${purchasedExpireOn})` : ""}.`
              : `Plan credits are used first. Bonus credits expire 90 days after they're granted${bonusExpiresOn ? ` (${bonusExpiresOn})` : ""}.`}
          </CreditsNote>
        </div>

        <section className="grid gap-3" aria-labelledby={`${id}-buy`}>
          <h3 id={`${id}-buy`} className="m-0 text-sm font-semibold">
            Buy credits
          </h3>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
            {packs.map((p) => (
              <li key={p.id} className="grid gap-3 rounded-lg border p-4">
                <div className="grid gap-1">
                  <p className="m-0 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-lg font-semibold tabular-nums">
                      {formatCredits(p.credits)}
                    </span>
                    {p.savePercent ? (
                      <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Save {p.savePercent}%
                      </span>
                    ) : null}
                  </p>
                  <p className="text-muted-foreground m-0 text-[13px]">
                    {formatUsd(p.price)}
                    {p.savePercent ? ` · $${String(p.perThousand)} per 1,000` : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Buy ${formatCredits(p.credits)} credits for ${formatUsd(p.price)}`}
                  onClick={() => openBuy(p)}
                >
                  Buy
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-2 rounded-lg border p-4">
          <div className="flex items-center gap-4">
            <Switch
              id={`${id}-auto`}
              checked={settings.enabled}
              disabled={toggle.pending}
              onCheckedChange={(checked) => void switchAuto(checked === true)}
            />
            <Label htmlFor={`${id}-auto`} className="grid flex-1 gap-1 font-normal">
              <span className="font-medium">Auto top-up</span>
              <span className="text-muted-foreground text-[13px] leading-snug">
                {settings.enabled && autoPack
                  ? `When the balance drops below ${formatCredits(settings.threshold)} credits, buy ${formatCredits(autoPack.credits)} for ${formatUsd(autoPack.price)} with ${card}.`
                  : "Off. Assistant pauses when the credits run out."}
              </span>
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setDraft(settings)
                save.setError(null)
                setView("auto")
              }}
            >
              Edit
            </Button>
          </div>
          <ErrorText error={toggle.error} />
        </div>

        <section className="grid gap-3" aria-labelledby={`${id}-history`}>
          <div className="flex items-center justify-between gap-3">
            <h3 id={`${id}-history`} className="m-0 text-sm font-semibold">
              History
            </h3>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto px-0"
              onClick={() => setView("receipts")}
            >
              All receipts
              <ArrowRightIcon />
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="pl-4">Date</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead className="pr-4 text-right">Credits</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="text-muted-foreground py-3 pl-4">{row.date}</TableCell>
                    <TableCell className="py-3">
                      <span className="grid gap-0.5">
                        <span>{row.title}</span>
                        {row.detail && (
                          <span className="text-muted-foreground text-[13px]">{row.detail}</span>
                        )}
                      </span>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "py-3 pr-4 text-right font-medium tabular-nums",
                        row.credits > 0 && POSITIVE,
                      )}
                    >
                      {signedCredits(row.credits)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </CardContent>

      <Dialog
        open={view === "buy" && pack !== undefined}
        onOpenChange={(open) => {
          if (!open) setView("overview")
        }}
      >
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
          {pack && (
            <>
              <DialogHeader>
                <DialogTitle>Buy {formatCredits(pack.credits)} credits</DialogTitle>
                <DialogDescription>
                  One-time purchase{end} Credits are shared by everyone in the workspace.
                </DialogDescription>
              </DialogHeader>
              <SummaryBox
                rows={[
                  { label: "Current balance", value: formatCredits(total) },
                  { label: "Adding", value: `+${formatCredits(pack.credits)}` },
                  {
                    label: "New balance",
                    value: `${formatCredits(total + pack.credits)} credits`,
                    total: true,
                  },
                ]}
              />
              <CreditsNote>Purchased credits expire 12 months after purchase.</CreditsNote>
              <CardRow label={card} />
              <ErrorText error={buy.error} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setView("overview")}>
                  Cancel
                </Button>
                <Button type="button" disabled={buy.pending} onClick={() => void pay(pack)}>
                  Pay {formatUsd(pack.price)}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={view === "auto"}
        onOpenChange={(open) => {
          if (!open) setView("overview")
        }}
      >
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Auto top-up</DialogTitle>
            <DialogDescription>
              Buys credits{workspace} so Assistant doesn&apos;t pause mid-month.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <p id={`${id}-threshold`} className="m-0 text-sm font-medium">
              When the balance drops below
            </p>
            <ToggleGroup
              type="single"
              variant="outline"
              aria-labelledby={`${id}-threshold`}
              value={String(draft.threshold)}
              onValueChange={(value) => {
                if (value) setDraft({ ...draft, threshold: Number(value) })
              }}
              className="justify-start"
            >
              {THRESHOLDS.map((threshold) => (
                <ToggleGroupItem key={threshold} value={String(threshold)} className="px-3">
                  {formatCredits(threshold)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="grid gap-2">
            <p className="m-0 text-sm font-medium">Buy</p>
            <PackRadioCards
              packs={packs}
              value={draft.packId}
              onValueChange={(value) => setDraft({ ...draft, packId: value })}
              label="Pack to buy"
              idPrefix={`${id}-auto`}
            />
          </div>
          {spendLimit && (
            <p className="text-muted-foreground m-0 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px]">
              Auto top-ups stop at your {formatUsd(spendLimit.limit)} monthly spend limit. Spent
              this month: {formatUsd(spendLimit.spent)}.
            </p>
          )}
          {permissionNote && (
            <p className="text-muted-foreground m-0 flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5">
              <LockIcon />
              {permissionNote}
            </p>
          )}
          <ErrorText error={save.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setView("overview")}>
              Cancel
            </Button>
            <Button type="button" disabled={save.pending} onClick={() => void saveAuto()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet
        open={view === "receipts"}
        onOpenChange={(open) => {
          if (!open) setView("overview")
        }}
      >
        <SheetContent className="w-full gap-0 sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Receipts</SheetTitle>
            <SheetDescription>Credit packs and auto top-ups{end}</SheetDescription>
          </SheetHeader>
          <div className="grid flex-1 content-start gap-4 overflow-y-auto px-4 pb-4">
            {allReceipts.length === 0 ? (
              <div className="grid justify-items-center gap-3 py-8 text-center">
                <ReceiptsEmptyGlassArt />
                <p className="m-0 font-semibold">No receipts yet</p>
                <p className="text-muted-foreground m-0 max-w-72 text-sm">
                  You haven&apos;t bought credits this month. Receipts for packs and auto top-ups
                  show up here{email ? ` and go to ${email}` : ""}.
                </p>
              </div>
            ) : (
              <>
                <ul className="m-0 grid list-none gap-3 p-0">
                  {allReceipts.map((receipt) => (
                    <li key={receipt.id} className="grid gap-2 rounded-lg border p-4 text-sm">
                      <p className="m-0 flex justify-between gap-3 font-medium">
                        <span>{receipt.id}</span>
                        <span className="tabular-nums">{formatUsd(receipt.price)}</span>
                      </p>
                      <p className="text-muted-foreground m-0 text-[13px]">
                        {receipt.date} · {formatCredits(receipt.credits)} credits · {receipt.card}
                      </p>
                      {onDownloadReceipt && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-fit"
                          disabled={download.pending}
                          onClick={() => void download.run(() => onDownloadReceipt(receipt))}
                        >
                          <DownloadIcon />
                          Download PDF
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
                <ErrorText error={download.error} />
                {purchases.length > 0 && (
                  <CreditsNote>
                    Purchased credits expire 12 months after purchase
                    {purchasedExpireOn ? ` (${purchasedExpireOn})` : ""}.
                  </CreditsNote>
                )}
              </>
            )}
          </div>
          <SheetFooter className="border-t sm:flex-row sm:justify-end">
            <Button type="button" onClick={() => setView("overview")}>
              Close
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </Card>
  )
}
