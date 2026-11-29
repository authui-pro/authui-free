import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"
import { INK_BLOB } from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 9e9fed68 · MIT License · https://authui.pro/license

type Theme = "light" | "dark" | "system"

const WINDOW =
  "M8 12 C8 7 11 5 16 5 L144 6 C149 6 152 8 152 13 L151 88 C151 93 148 95 143 95 L16 94 C11 94 8 92 8 87 Z"
/** The window's page in each theme: literal colours, the picture shows a theme, not the project's. */
const PAGE = { light: "fill-white", dark: "fill-[#17181c]" }
const LINE = { light: "stroke-[#14161a]", dark: "stroke-[#f4f4f5]" }
const DOT = { light: "fill-[#14161a]", dark: "fill-[#f4f4f5]" }

/** The app inside a window: title bar dots, a sidebar, three lines and a button. */
function App({ tone }: { tone: "light" | "dark" }) {
  return (
    <g className={LINE[tone]}>
      <path d="M9 23 C50 24 110 22 151 23" />
      {[18, 26, 34].map((cx) => (
        <circle key={cx} cx={cx} cy="14" r="2.4" className={`${DOT[tone]} stroke-none`} />
      ))}
      <path d="M44 24 C45 50 44 70 44 94" />
      <path d="M56 38 H118 M56 52 H134 M56 66 H106" />
      <path d="M112 77 C112 75 113 74 115 74 L136 75 C138 75 139 76 139 78 L138 84 C138 86 137 87 135 87 L115 86 C113 86 112 85 112 83 Z" />
    </g>
  )
}

/** One inked window in a theme (168×106): light, dark on an ochre shadow, or split sun and moon. */
function Window({ theme }: { theme: Theme }) {
  return (
    <g>
      {theme === "dark" && (
        <path
          d="M18 18 C18 13 21 11 26 11 L154 12 C159 12 162 14 162 19 L161 94 C161 99 158 101 153 101 L26 100 C21 100 18 98 18 93 Z"
          className={INK_BLOB}
        />
      )}
      <path d={WINDOW} className={`${PAGE[theme === "dark" ? "dark" : "light"]} stroke-none`} />
      {theme === "system" ? (
        <>
          <path
            d="M118 6 L144 6 C149 6 152 8 152 13 L151 88 C151 93 148 95 143 95 L42 94 Z"
            className={`${PAGE.dark} stroke-none`}
          />
          <g className={LINE.light}>
            <circle cx="54" cy="40" r="10" />
            <path d="M54 22 V26 M54 54 V58 M36 40 H40 M68 40 H72 M41 27 L44 30 M64 50 L67 53 M41 53 L44 50 M64 30 L67 27" />
          </g>
          <path
            d="M118 52 C108 54 102 64 106 74 C110 83 122 86 130 80 C120 80 113 72 115 63 C116 58 118 55 118 52 Z"
            className={LINE.dark}
          />
        </>
      ) : (
        <App tone={theme} />
      )}
      <path d={WINDOW} className="stroke-foreground" />
    </g>
  )
}

/**
 * Inked windows of the three themes: Light, Dark (on an ochre shadow) and System (half sun, half
 * moon). Pass `theme` to draw one window for a theme card; without it all three stand in a row.
 */
export function ThemeInkCardsArt({ theme, ...props }: ComponentProps<"div"> & { theme?: Theme }) {
  const themes: readonly Theme[] = theme ? [theme] : ["light", "dark", "system"]
  const width = themes.length * 168
  return (
    <SceneRoot {...props}>
      <svg
        viewBox={`0 0 ${String(width)} 106`}
        width={theme ? 168 : 330}
        height={theme ? 106 : 70}
        fill="none"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block overflow-visible"
      >
        {themes.map((t, index) => (
          <g key={t} transform={`translate(${String(index * 168)} 0)`}>
            <Window theme={t} />
          </g>
        ))}
      </svg>
    </SceneRoot>
  )
}
