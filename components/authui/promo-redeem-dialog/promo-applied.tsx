import { formatDate, formatDay } from "../billing-kit/format"
import type { AppliedPromo } from "./promo-types"

// Copyright (c) 2026 AuthUI · promo-redeem-dialog 1.0.0 · MIT License · https://authui.pro/license

/** The applied code spelled out: the discount, how long it runs and the next charge. */
export function AppliedDetails({
  promo,
  money,
  locale,
  per = "month",
}: {
  promo: AppliedPromo
  money: (cents: number) => string
  locale?: string
  per?: string
}) {
  return (
    <dl className="divide-y rounded-lg border text-sm">
      <div className="flex justify-between gap-4 px-3 py-2.5">
        <dt className="text-muted-foreground">Discount</dt>
        <dd className="text-right tabular-nums">
          {promo.amountLabel} · {money(-promo.amountOff)} a {per}
        </dd>
      </div>
      <div className="flex justify-between gap-4 px-3 py-2.5">
        <dt className="text-muted-foreground">Runs</dt>
        <dd className="text-right tabular-nums">
          {formatDate(promo.starts, locale)} –{" "}
          {promo.ends ? formatDate(promo.ends, locale) : "forever"}
        </dd>
      </div>
      {promo.nextCharge && (
        <div className="flex justify-between gap-4 px-3 py-2.5">
          <dt className="text-muted-foreground">
            Next charge, {formatDay(promo.nextCharge.date, locale)}
          </dt>
          <dd className="flex items-baseline gap-2 tabular-nums">
            <s className="text-muted-foreground text-xs">{money(promo.nextCharge.regular)}</s>
            {money(promo.nextCharge.amount)}
          </dd>
        </div>
      )}
    </dl>
  )
}
