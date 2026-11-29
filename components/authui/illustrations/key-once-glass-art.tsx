import { useId, type ComponentProps } from "react"

import { PAY_GLASS as G, PayGlassDefs } from "./billing-payments-glass-parts"
import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 0766c54f · MIT License · https://authui.pro/license

/**
 * Glass: an indigo key tile between a frosted card with a masked key (three dots shown, one
 * hidden) and a frosted "Shown once" chip: a new key you see one time.
 */
export function KeyOnceGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const accent = `url(#${id}-a)`
  const sheen = `url(#${id}-w)`
  const body = `url(#${id}-t)`
  return (
    <SceneRoot className={className} {...props}>
      <svg width="260" height="136" viewBox="0 -4 260 136" fill="none" className="block">
        <PayGlassDefs id={id} tone="indigo" />
        <circle cx="96" cy="60" r="58" fill={`url(#${id}-b1)`} />
        <circle cx="170" cy="70" r="54" fill={`url(#${id}-b2)`} />
        <ellipse cx="132" cy="114" rx="70" ry="7" fill={`url(#${id}-sh)`} />
        <g transform="rotate(-8 62 66)">
          <rect x="22" y="34" width="80" height="62" rx="14" fill={body} className={G.edge} />
          <rect x="22" y="34" width="80" height="62" rx="14" fill={sheen} />
          <rect x="34" y="48" width="36" height="6" rx="3" className="fill-muted-foreground/30" />
          <circle cx="38" cy="72" r="4" fill={accent} />
          <circle cx="50" cy="72" r="4" fill={accent} />
          <circle cx="62" cy="72" r="4" fill={accent} />
          <circle cx="74" cy="72" r="4" className="fill-muted-foreground/30" />
          <rect x="34" y="84" width="52" height="5" rx="2.5" className="fill-muted-foreground/30" />
        </g>
        <g transform="rotate(7 200 64)">
          <rect x="164" y="40" width="74" height="48" rx="14" fill={body} className={G.edge} />
          <rect x="164" y="40" width="74" height="48" rx="14" fill={sheen} />
          <text
            x="201"
            y="61"
            textAnchor="middle"
            className="fill-foreground text-xs font-semibold"
          >
            Shown
          </text>
          <text
            x="201"
            y="77"
            textAnchor="middle"
            className="fill-foreground text-xs font-semibold"
          >
            once
          </text>
        </g>
        <rect x="98" y="30" width="68" height="68" rx="20" fill={accent} />
        <rect x="98" y="30" width="68" height="68" rx="20" fill={sheen} />
        <rect
          x="98.5"
          y="30.5"
          width="67"
          height="67"
          rx="19.5"
          stroke="#fff"
          strokeOpacity="0.35"
        />
        <g
          transform="translate(115 47) scale(1.42)"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
          <circle cx="16.5" cy="7.5" r="1" fill="#fff" />
        </g>
        <path d="M170 18q1.6 7 8 8.5-6.4 1.5-8 8.5-1.6-7-8-8.5 6.4-1.5 8-8.5z" fill={accent} />
        <path
          d="M92 104q1 4.5 5 5.5-4 1-5 5.5-1-4.5-5-5.5 4-1 5-5.5z"
          fill={accent}
          opacity="0.7"
        />
      </svg>
    </SceneRoot>
  )
}
