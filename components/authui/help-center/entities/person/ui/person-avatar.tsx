import { useId } from "react"

import { cn } from "@/lib/utils"

import type { Person } from "../../../shared/api/people"

// Copyright (c) 2026 AuthUI · shared file 8ac51557 · MIT License · https://authui.pro/license

const EYES = "#1f2430"

function HairBack({ person }: { person: Person }) {
  const fill = person.hairColor
  if (person.hair === "long")
    return <path d="M18 27C18 15 25 12 32 12s14 3 14 15l1 20H17z" fill={fill} />
  if (person.hair === "bob")
    return <path d="M18.5 28C18.5 16 25 13 32 13s13.5 3 13.5 15v9h-27z" fill={fill} />
  if (person.hair === "bun") return <circle cx="32" cy="13.5" r="6" fill={fill} />
  return null
}

function HairFront({ person }: { person: Person }) {
  const fill = person.hairColor
  switch (person.hair) {
    case "bob":
    case "long":
      return (
        <path d="M20 27c0-9 5.5-13 12-13 7 0 12 4 12 12-4-4.5-9-6-15-5-4 .8-7 3-9 6z" fill={fill} />
      )
    case "bun":
      return (
        <path
          d="M20.2 26c.5-8 5.5-11.5 11.8-11.5 6.5 0 11.3 3.5 11.8 11.5-4-3.8-8-5-11.8-5s-7.8 1.2-11.8 5z"
          fill={fill}
        />
      )
    case "curly":
      return (
        <g fill={fill}>
          <circle cx="22" cy="21" r="5.5" />
          <circle cx="27" cy="16.5" r="5.5" />
          <circle cx="33.5" cy="15" r="5.8" />
          <circle cx="39.5" cy="17.5" r="5.5" />
          <circle cx="43" cy="23" r="4.5" />
          <circle cx="20.5" cy="26.5" r="3.5" />
        </g>
      )
    case "side":
      return (
        <path
          d="M20 28c-1-11 7-15 13-14 8 1 12 7 11 14-2-6-7-9-14-8-4 .5-8 3.5-10 8z"
          fill={fill}
        />
      )
    case "buzz":
      return (
        <path
          d="M20.4 25.5c.6-7.6 5.4-10.5 11.6-10.5s11 2.9 11.6 10.5c-3.6-3.4-7.6-4.5-11.6-4.5s-8 1.1-11.6 4.5z"
          fill={fill}
          opacity=".9"
        />
      )
  }
}

function Face({ person }: { person: Person }) {
  return (
    <>
      {person.beard && (
        <path
          d="M21 30c1 8 6 12 11 12s10-4 11-12c-2 4-6 6.5-11 6.5S23 34 21 30z"
          fill={person.hairColor}
        />
      )}
      <circle cx="27.6" cy="29" r="1.25" fill={EYES} />
      <circle cx="36.4" cy="29" r="1.25" fill={EYES} />
      {!person.beard && (
        <path
          d="M29 33.4q3 2.2 6 0"
          fill="none"
          stroke={EYES}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
      {person.glasses && (
        <g fill="none" stroke={EYES} strokeWidth="1.1">
          <circle cx="27.6" cy="29" r="3.3" />
          <circle cx="36.4" cy="29" r="3.3" />
          <path d="M30.9 29h2.2" />
        </g>
      )}
    </>
  )
}

/**
 * A person's drawn avatar: a flat character (skin, hair, shirt, glasses, beard) in a circle.
 * Size it with `className` (default 32px); swap in a photo where you have one. It is decoration
 * (the name is beside it) unless you give it a `label`: then it is an image with that name.
 */
export function PersonAvatar({
  person,
  label,
  className,
}: {
  person: Person
  label?: string
  className?: string
}) {
  const clip = `${useId()}-clip`
  return (
    <svg
      viewBox="8 9 48 48"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("ring-border size-8 shrink-0 rounded-full ring-1", className)}
    >
      <defs>
        <clipPath id={clip}>
          <circle cx="32" cy="33" r="24" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="64" height="64" fill={person.tint} />
        <HairBack person={person} />
        <path d="M8 66c1-13 11-20 24-20s23 7 24 20z" fill={person.shirt} />
        <rect x="28" y="36" width="8" height="11" rx="3" fill={person.skin} />
        <path
          d="M27 46.5q5 3.5 10 0"
          fill="none"
          stroke="#000"
          strokeOpacity=".12"
          strokeWidth="2"
        />
        <circle cx="32" cy="28" r="12" fill={person.skin} />
        <circle cx="20.5" cy="29" r="2.4" fill={person.skin} />
        <circle cx="43.5" cy="29" r="2.4" fill={person.skin} />
        <Face person={person} />
        <HairFront person={person} />
      </g>
    </svg>
  )
}
