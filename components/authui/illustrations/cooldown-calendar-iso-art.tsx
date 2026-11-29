import type { ComponentProps } from "react"

import {
  Face,
  ISO_ACC_FILL,
  ISO_ACC_STROKE,
  ISO_WIN,
  SsoIsoBadge,
  SsoIsoScene,
} from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 5bc28f81 · MIT License · https://authui.pro/license

/** Isometric: a calendar block with a blue header and day windows, a clock badge and a parcel. */
export function CooldownCalendarIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[-94, -86, 194, 176]} className={className} {...props}>
      <Face tone="gl" points="-90.1,18.0 27.7,86.0 27.7,80.0 -90.1,12.0" />
      <Face tone="gr" points="97.0,46.0 27.7,86.0 27.7,80.0 97.0,40.0" />
      <Face tone="gt" points="-20.8,-28.0 97.0,40.0 27.7,80.0 -90.1,12.0" />
      <Face tone="al" points="41.6,46.0 55.4,54.0 55.4,38.0 41.6,30.0" />
      <Face tone="ar" points="69.3,46.0 55.4,54.0 55.4,38.0 69.3,30.0" />
      <Face tone="at" points="55.4,22.0 69.3,30.0 55.4,38.0 41.6,30.0" />
      <Face tone="l" points="-29.4,21.0 19.1,49.0 19.1,-15.0 -29.4,-43.0" />
      <Face tone="r" points="29.4,43.0 19.1,49.0 19.1,-15.0 29.4,-21.0" />
      <Face tone="top" points="-19.1,-49.0 29.4,-21.0 19.1,-15.0 -29.4,-43.0" />
      <polygon points="-29.4,-30.0 19.1,-2.0 19.1,-15.0 -29.4,-43.0" className={ISO_ACC_FILL} />
      <Face tone="r" points="-25.1,-14.5 -18.2,-10.5 -18.2,-17.5 -25.1,-21.5" />
      <Face tone="r" points="-13.9,-8.0 -6.9,-4.0 -6.9,-11.0 -13.9,-15.0" />
      <Face tone="r" points="-2.6,-1.5 4.3,2.5 4.3,-4.5 -2.6,-8.5" />
      <Face tone="r" points="8.7,5.0 15.6,9.0 15.6,2.0 8.7,-2.0" />
      <Face tone="r" points="-25.1,-3.5 -18.2,0.5 -18.2,-6.5 -25.1,-10.5" />
      <Face tone="r" points="-13.9,3.0 -6.9,7.0 -6.9,0.0 -13.9,-4.0" />
      <Face tone="r" points="-2.6,9.5 4.3,13.5 4.3,6.5 -2.6,2.5" />
      <Face tone="r" points="8.7,16.0 15.6,20.0 15.6,13.0 8.7,9.0" />
      <Face tone="r" points="-25.1,7.5 -18.2,11.5 -18.2,4.5 -25.1,0.5" />
      <polygon points="-13.9,14.0 -6.9,18.0 -6.9,11.0 -13.9,7.0" className={ISO_WIN} />
      <polygon points="-2.6,20.5 4.3,24.5 4.3,17.5 -2.6,13.5" className={ISO_WIN} />
      <polygon points="8.7,27.0 15.6,31.0 15.6,24.0 8.7,20.0" className={ISO_WIN} />
      <polygon points="-25.1,18.5 -18.2,22.5 -18.2,15.5 -25.1,11.5" className={ISO_WIN} />
      <Face tone="ar" points="-13.9,25.0 -6.9,29.0 -6.9,22.0 -13.9,18.0" />
      <polygon points="-2.6,31.5 4.3,35.5 4.3,28.5 -2.6,24.5" className={ISO_WIN} />
      <polygon points="8.7,38.0 15.6,42.0 15.6,35.0 8.7,31.0" className={ISO_WIN} />
      <path
        d="M-12.1 -35V-45M12.1 -21V-31"
        strokeWidth="3"
        strokeLinecap="round"
        className={ISO_ACC_STROKE}
      />
      <SsoIsoBadge cx={0} cy={-66} className={ISO_ACC_STROKE}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </SsoIsoBadge>
    </SsoIsoScene>
  )
}
