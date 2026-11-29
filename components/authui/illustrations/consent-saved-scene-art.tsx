import type { ComponentProps } from "react"

import { DATA_SCENE as S, DataScene, DataSheet } from "./data-scene-parts"

// Copyright (c) 2026 AuthUI · shared file 77032246 · MIT License · https://authui.pro/license

/** A switch with its knob at `x` (on: blue, off: grey) on a 26×14 track at (190, y). */
function Toggle({ y, on }: { y: number; on: boolean }) {
  return (
    <>
      <rect x="190" y={y} width="26" height="14" rx="7" className={on ? S.accent : S.off} />
      <circle cx={on ? 209 : 197} cy={y + 7} r="5" fill="#fff" />
    </>
  )
}

/** A cookie settings sheet with two switches on and one off, a blue check on its corner. */
export function ConsentSavedSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <DataScene width={300} height={159} viewBox="10 2 260 138" className={className} {...props}>
      <rect x="54" y="26" width="174" height="108" rx="14" className={S.shadow} />
      <DataSheet x="50.5" y="20.5" width="180" height="108" rx="12" />
      <rect x="64" y="34" width="26" height="26" rx="8" className={S.tint} />
      <g
        transform="translate(67 37) scale(0.833)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={S.accentLine}
      >
        <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
        <path d="M8.5 8.5v.01M16 15.5v.01M12 12v.01M11 17v.01M7 14v.01" />
      </g>
      <rect x="100" y="38" width="72" height="8" rx="4" className={S.skeleton} />
      <rect x="100" y="50" width="44" height="6" rx="3" className={S.skeleton} />
      <rect x="64" y="75" width="70" height="8" rx="4" className={S.skeleton} />
      <Toggle y={72} on />
      <rect x="64" y="93" width="56" height="8" rx="4" className={S.skeleton} />
      <Toggle y={90} on />
      <rect x="64" y="111" width="80" height="8" rx="4" className={S.skeleton} />
      <Toggle y={108} on={false} />
      <circle cx="228" cy="24" r="15" strokeWidth="4" className={`${S.accent} ${S.cardLine}`} />
      <path
        d="M221.5 24 L226 28.5 L234.5 19.5"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </DataScene>
  )
}
