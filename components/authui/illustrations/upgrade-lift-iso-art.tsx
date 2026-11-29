import type { ComponentProps } from "react"

import { Face, ISO_ACC_STROKE, ISO_MUTE_STROKE, SsoIsoScene } from "./sso-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 97345e2e · MIT License · https://authui.pro/license

/**
 * Isometric: a scissor lift raises an orange block from the low platform to the upper shelf of a
 * blue rack, a dashed blue arrow showing the way and a dashed footprint where it lands.
 */
export function UpgradeLiftIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SsoIsoScene box={[44, -26, 196, 166]} className={className} {...props}>
      <Face tone="gl" points="47.3,66.0 159.8,131.0 159.8,139.0 47.3,74.0" />
      <Face tone="gr" points="232.6,89.0 159.8,131.0 159.8,139.0 232.6,97.0" />
      <Face tone="gt" points="120.0,24.0 232.6,89.0 159.8,131.0 47.3,66.0" />
      <Face tone="l" points="180.6,9.0 184.1,11.0 184.1,71.0 180.6,69.0" />
      <Face tone="r" points="187.5,9.0 184.1,11.0 184.1,71.0 187.5,69.0" />
      <Face tone="top" points="184.1,7.0 187.5,9.0 184.1,11.0 180.6,9.0" />
      <Face tone="l" points="217.0,30.0 220.5,32.0 220.5,92.0 217.0,90.0" />
      <Face tone="r" points="223.9,30.0 220.5,32.0 220.5,92.0 223.9,90.0" />
      <Face tone="top" points="220.5,28.0 223.9,30.0 220.5,32.0 217.0,30.0" />
      <Face tone="l" points="146.0,29.0 149.4,31.0 149.4,91.0 146.0,89.0" />
      <Face tone="r" points="152.9,29.0 149.4,31.0 149.4,91.0 152.9,89.0" />
      <Face tone="top" points="149.4,27.0 152.9,29.0 149.4,31.0 146.0,29.0" />
      <Face tone="l" points="182.4,50.0 185.8,52.0 185.8,112.0 182.4,110.0" />
      <Face tone="r" points="189.3,50.0 185.8,52.0 185.8,112.0 189.3,110.0" />
      <Face tone="top" points="185.8,48.0 189.3,50.0 185.8,52.0 182.4,50.0" />
      <Face tone="l" points="142.5,23.0 185.8,48.0 185.8,54.0 142.5,29.0" />
      <Face tone="r" points="227.4,24.0 185.8,48.0 185.8,54.0 227.4,30.0" />
      <Face tone="top" points="184.1,-1.0 227.4,24.0 185.8,48.0 142.5,23.0" />
      <Face tone="l" points="185.8,6.0 201.4,15.0 201.4,33.0 185.8,24.0" />
      <Face tone="r" points="217.0,6.0 201.4,15.0 201.4,33.0 217.0,24.0" />
      <Face tone="top" points="201.4,-3.0 217.0,6.0 201.4,15.0 185.8,6.0" />
      <polygon
        points="166.8,14.8 182.4,23.8 166.8,32.8 151.2,23.8"
        strokeWidth="1.4"
        strokeDasharray="3 4"
        className={`fill-none ${ISO_MUTE_STROKE}`}
      />
      <Face tone="gl" points="62.8,64.0 94.0,82.0 94.0,85.0 62.8,67.0" />
      <Face tone="gr" points="125.2,64.0 94.0,82.0 94.0,85.0 125.2,67.0" />
      <Face tone="gt" points="94.0,46.0 125.2,64.0 94.0,82.0 62.8,64.0" />
      <path
        d="M94.0 48.0L121.7 37.0"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={ISO_MUTE_STROKE}
      />
      <path
        d="M121.7 64.0L94.0 21.0"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={ISO_MUTE_STROKE}
      />
      <path
        d="M66.3 64.0L94.0 53.0"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={ISO_MUTE_STROKE}
      />
      <path
        d="M94.0 80.0L66.3 37.0"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={ISO_MUTE_STROKE}
      />
      <Face tone="gl" points="59.4,32.0 94.0,52.0 94.0,57.0 59.4,37.0" />
      <Face tone="gr" points="128.7,32.0 94.0,52.0 94.0,57.0 128.7,37.0" />
      <Face tone="gt" points="94.0,12.0 128.7,32.0 94.0,52.0 59.4,32.0" />
      <Face tone="al" points="78.4,14.0 94.0,23.0 94.0,41.0 78.4,32.0" />
      <Face tone="ar" points="109.6,14.0 94.0,23.0 94.0,41.0 109.6,32.0" />
      <Face tone="at" points="94.0,5.0 109.6,14.0 94.0,23.0 78.4,14.0" />
      <path
        d="M94.0 10.0Q130.4 -24.0 166.8 20.0"
        strokeWidth="1.8"
        strokeDasharray="4 4"
        strokeLinecap="round"
        className={ISO_ACC_STROKE}
      />
      <path
        d="M165.5 13.1L166.8 20.0L160.3 17.4"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={ISO_ACC_STROKE}
      />
    </SsoIsoScene>
  )
}
