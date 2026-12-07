import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { ISO_FILL, ISO_WIN } from "./sso-iso-parts"
import {
  TEAMS_ISO_EDGE,
  TeamsFace,
  TeamsIsoBadge,
  TeamsIsoScene,
  teamsIsoFill,
} from "./teams-iso-parts"

// Copyright (c) 2026 AuthUI · shared file 5a322c77 · MIT License · https://authui.pro/license

/**
 * Isometric: a periwinkle building with an orange door, a doormat and a nameplate, a person badge
 * above: you are invited in.
 */
export function DoorNameplateIsoArt({ className, ...props }: ComponentProps<"div">) {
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
      <polygon points="-3.5,-8.0 12.1,1.0 12.1,19.0 -3.5,10.0" className={teamsIsoFill("at")} />
      <polygon
        points="22.5,7.0 45.0,20.0 45.0,30.0 22.5,17.0"
        strokeWidth="1"
        strokeLinejoin="round"
        className={cn(ISO_WIN, TEAMS_ISO_EDGE)}
      />
      <polygon points="25.1,12.0 38.1,19.5 38.1,21.5 25.1,14.0" className={teamsIsoFill("r")} />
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
      <TeamsFace tone="al" points="-20.8,36.5 3.5,50.5 3.5,52.0 -20.8,38.0" />
      <TeamsFace tone="ar" points="15.6,43.5 3.5,50.5 3.5,52.0 15.6,45.0" />
      <TeamsFace tone="at" points="-8.7,29.5 15.6,43.5 3.5,50.5 -20.8,36.5" />
      <circle cx="10.4" cy="22.0" r="1.8" className={ISO_FILL.ar} />
      <TeamsIsoBadge cx={23.4} cy={-51.5} r={15}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="m16 11 2 2 4-4" />
      </TeamsIsoBadge>
    </TeamsIsoScene>
  )
}
