import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { ISO_WIN } from "./sso-iso-parts"
import { TEAMS_ISO_EDGE, TeamsFace, TeamsIsoBadge, TeamsIsoScene } from "./teams-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 5bd730a1 · MIT License · https://authui.pro/license

/**
 * Isometric: a periwinkle building with its orange door shut behind a barrier, a cross badge above:
 * the invitation was declined.
 */
export function DeclinedDoorClosedIsoArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsIsoScene box={[-83.7, -68, 184.7, 180]} className={className} {...props}>
      <TeamsFace tone="gl" points="-79.7,46.0 17.3,102.0 17.3,108.0 -79.7,52.0" />
      <TeamsFace tone="gr" points="97.0,56.0 17.3,102.0 17.3,108.0 97.0,62.0" />
      <TeamsFace tone="gt" points="0.0,0.0 97.0,56.0 17.3,102.0 -79.7,46.0" />
      <TeamsFace tone="l" points="-19.1,-41.0 53.7,1.0 53.7,65.0 -19.1,23.0" />
      <TeamsFace tone="r" points="65.8,-6.0 53.7,1.0 53.7,65.0 65.8,58.0" />
      <TeamsFace tone="top" points="-6.9,-48.0 65.8,-6.0 53.7,1.0 -19.1,-41.0" />
      <TeamsFace tone="r" points="-6.9,-14.0 15.6,-1.0 15.6,43.0 -6.9,30.0" />
      <TeamsFace tone="al" points="-5.2,-11.0 13.8,0.0 13.8,42.0 -5.2,31.0" />
      <TeamsFace tone="al" points="-18.2,11.5 16.5,31.5 16.5,36.5 -18.2,16.5" />
      <TeamsFace tone="ar" points="19.1,30.0 16.5,31.5 16.5,36.5 19.1,35.0" />
      <TeamsFace tone="at" points="-15.6,10.0 19.1,30.0 16.5,31.5 -18.2,11.5" />
      <TeamsFace tone="al" points="-19.1,7.0 -15.6,9.0 -15.6,31.0 -19.1,29.0" />
      <TeamsFace tone="ar" points="-12.1,7.0 -15.6,9.0 -15.6,31.0 -12.1,29.0" />
      <TeamsFace tone="at" points="-15.6,5.0 -12.1,7.0 -15.6,9.0 -19.1,7.0" />
      <TeamsFace tone="al" points="15.6,27.0 19.1,29.0 19.1,51.0 15.6,49.0" />
      <TeamsFace tone="ar" points="22.5,27.0 19.1,29.0 19.1,51.0 22.5,49.0" />
      <TeamsFace tone="at" points="19.1,25.0 22.5,27.0 19.1,29.0 15.6,27.0" />
      <polygon
        points="22.5,7.0 45.0,20.0 45.0,30.0 22.5,17.0"
        strokeWidth="1"
        strokeLinejoin="round"
        className={cn(ISO_WIN, TEAMS_ISO_EDGE)}
      />
      <polygon
        points="22.5,-11.0 31.2,-6.0 31.2,4.0 22.5,-1.0"
        strokeWidth="1"
        strokeLinejoin="round"
        className={cn(ISO_WIN, TEAMS_ISO_EDGE)}
      />
      <polygon
        points="34.6,-4.0 43.3,1.0 43.3,11.0 34.6,6.0"
        strokeWidth="1"
        strokeLinejoin="round"
        className={cn(ISO_WIN, TEAMS_ISO_EDGE)}
      />
      <TeamsIsoBadge cx={23.4} cy={-51.5} r={15}>
        <path d="M18 6 6 18M6 6l12 12" />
      </TeamsIsoBadge>
    </TeamsIsoScene>
  )
}
