import type { ComponentProps } from "react"

import { TonalScene } from "./password-reset-tonal-parts"

// Copyright (c) 2026 AuthUI · shared file fa9e4349 · MIT License · https://authui.pro/license

/** The violet tones of an empty team: soft blob, deep person, light and dark. */
const LILAC = "fill-[#e4defd] dark:fill-[#2f2858]"
const VIOLET = "fill-[#5b45c9] dark:fill-[#b3a4ff]"
const DASH = "stroke-[#5b45c9]/55 dark:stroke-[#b3a4ff]"

/** Tonal: you on a lilac blob beside a dashed empty seat and a green plus: invite a teammate. */
export function FirstTeammateSeatTonalArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TonalScene width={240} height={144} viewBox="0 0 220 132" className={className} {...props}>
      <path
        d="M110 10c14 0 20 9 30 13s22 2 28 13-1 20 2 30 12 18 6 29-18 10-26 17-11 18-24 19-19-8-28-9-21 6-31-2-6-20-10-30-15-17-9-28 18-12 25-20 6-15 17-20 13-12 21-12z"
        className={LILAC}
      />
      <circle cx="92" cy="56" r="15" className={VIOLET} />
      <path d="M64 102c0-17 12-28 28-28s28 11 28 28z" className={VIOLET} />
      <circle cx="140" cy="60" r="12" strokeWidth={3} strokeDasharray="5 4" className={DASH} />
      <path
        d="M118 102c1-14 10-23 22-23s21 9 22 23"
        strokeWidth={3}
        strokeDasharray="5 4"
        className={DASH}
      />
      <circle cx="164" cy="38" r="13" className="fill-[#1f9d55] dark:fill-[#4ade80]" />
      <path
        d="M164 31v14M157 38h14"
        strokeWidth={3.2}
        className="stroke-white dark:stroke-[#0d2e1b]"
      />
      <circle cx="34" cy="40" r="7" className="fill-[#ffd8a8] dark:fill-[#8a5a1e]" />
      <circle cx="196" cy="98" r="6" className="fill-[#bfeccf] dark:fill-[#1f6b42]" />
      <circle cx="44" cy="104" r="3.5" className={VIOLET} />
      <path
        d="M188 12l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z"
        className={VIOLET}
      />
    </TonalScene>
  )
}
