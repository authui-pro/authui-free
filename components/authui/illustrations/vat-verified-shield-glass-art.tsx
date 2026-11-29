import { useId, type ComponentProps } from "react"

import { PAY_GLASS as G, PayGlassDefs, PayGlassScene } from "./billing-payments-glass-parts"

// Copyright (c) 2026 AuthUI · shared file 5ee15d15 · MIT License · https://authui.pro/license

/**
 * An indigo-to-violet glass tile with a document and a shield on it, two frosted sheets behind
 * it and a "VAT verified" chip under it.
 */
export function VatVerifiedShieldGlassArt({ className, ...props }: ComponentProps<"div">) {
  const id = useId()
  const accent = `url(#${id}-a)`
  const body = `url(#${id}-t)`
  return (
    <PayGlassScene className={className} {...props}>
      <PayGlassDefs id={id} tone="indigo" />
      <circle cx="98" cy="64" r="64" fill={`url(#${id}-b1)`} />
      <circle cx="146" cy="76" r="58" fill={`url(#${id}-b2)`} />
      <ellipse cx="120" cy="124" rx="56" ry="7" fill={`url(#${id}-sh)`} />
      <g transform="rotate(-10 62 70)">
        <rect x="34" y="34" width="56" height="72" rx="12" fill={body} className={G.edge} />
        <path
          d="M46 52h26M46 61h20M46 70h24"
          strokeWidth="3"
          strokeLinecap="round"
          className={G.line}
        />
      </g>
      <g transform="rotate(10 178 70)">
        <rect x="150" y="34" width="56" height="72" rx="12" fill={body} className={G.edge} />
        <path
          d="M162 52h26M162 61h20M162 70h24"
          strokeWidth="3"
          strokeLinecap="round"
          className={G.line}
        />
      </g>
      <rect x="72" y="14" width="96" height="96" rx="24" fill={accent} />
      <rect x="72" y="14" width="96" height="96" rx="24" fill={`url(#${id}-w)`} />
      <g stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M106 36h20l12 12v38a4 4 0 0 1-4 4h-28a4 4 0 0 1-4-4V40a4 4 0 0 1 4-4z" />
        <path d="M126 36v12h12M108 54h12M108 63h8" />
        <path d="M131 66l9 3.4v6.2c0 6-4 9.6-9 11.6-5-2-9-5.6-9-11.6v-6.2z" fill={accent} />
        <path d="M127.2 76.4l2.8 2.8 5-5.4" strokeWidth="2.6" />
      </g>
      <rect x="70" y="116" width="100" height="26" rx="13" fill={body} className={G.edge} />
      <circle cx="86" cy="129" r="7" className={G.ok} />
      <path
        d="M82.8 129.2l2.2 2.2 4-4.4"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="98" y="133.2" fontSize="12" fontWeight="500" className={G.text}>
        VAT verified
      </text>
      <path
        d="M190 24q1.6 6 7.6 7.6-6 1.6-7.6 7.6-1.6-6-7.6-7.6 6-1.6 7.6-7.6z"
        fill={accent}
        opacity="0.8"
      />
      <path d="M44 120q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5z" fill={accent} opacity="0.6" />
    </PayGlassScene>
  )
}
