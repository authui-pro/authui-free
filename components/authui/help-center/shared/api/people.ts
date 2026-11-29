/**
 * Sample data: the people, the signed-in user, and below them the workspaces, requests, guides and
 * status the pages read (`shared/api/*`). Replace it with your backend's. "Now" is Thu Nov 26,
 * 2026, 14:45 in Berlin (`NOW_ISO`); every time shown is in the user's time zone.
 */
// Copyright (c) 2026 AuthUI · shared file 8246fee5 · MIT License · https://authui.pro/license

export const NOW_ISO = "2026-11-26T14:45:00+01:00"

/** Who appears in the Help Center (the user, agents, teammates). */
export type PersonId = "JL" | "MC" | "RS" | "DP" | "AK" | "SO"

/** A person, with the traits their drawn avatar is made of. */
export interface Person {
  id: PersonId
  name: string
  role: string
  /** Avatar: skin, hair style and color, shirt, backdrop tint (CSS colors). */
  skin: string
  hair: "bob" | "long" | "curly" | "bun" | "side" | "buzz"
  hairColor: string
  shirt: string
  tint: string
  glasses: boolean
  beard: boolean
}

/** Everyone in the sample data, by initials. */
export const PEOPLE: Record<PersonId, Person> = {
  JL: {
    id: "JL",
    name: "Jamie Lee",
    role: "Engineering lead",
    skin: "#f1c7a3",
    hair: "bob",
    hairColor: "#3b2a20",
    shirt: "#4f6cf0",
    tint: "#e3e9ff",
    glasses: false,
    beard: false,
  },
  MC: {
    id: "MC",
    name: "Mia Chen",
    role: "Billing",
    skin: "#f6d5b8",
    hair: "long",
    hairColor: "#17151a",
    shirt: "#e4577d",
    tint: "#ffe3ea",
    glasses: true,
    beard: false,
  },
  RS: {
    id: "RS",
    name: "Rafael Santos",
    role: "Sign-in & SSO",
    skin: "#c98e62",
    hair: "curly",
    hairColor: "#2a1d16",
    shirt: "#1fa36a",
    tint: "#dcf5e8",
    glasses: false,
    beard: true,
  },
  DP: {
    id: "DP",
    name: "Dana Park",
    role: "API",
    skin: "#e6b48c",
    hair: "bun",
    hairColor: "#5a3a22",
    shirt: "#7c5cf0",
    tint: "#ece6ff",
    glasses: false,
    beard: false,
  },
  AK: {
    id: "AK",
    name: "Alex Kim",
    role: "Teammate",
    skin: "#f3cfae",
    hair: "side",
    hairColor: "#22201f",
    shirt: "#f0a020",
    tint: "#fff0d6",
    glasses: true,
    beard: false,
  },
  SO: {
    id: "SO",
    name: "Sam Ortiz",
    role: "Teammate",
    skin: "#8a5a3c",
    hair: "buzz",
    hairColor: "#141210",
    shirt: "#0ea5b7",
    tint: "#d8f4f7",
    glasses: false,
    beard: false,
  },
}

/** The signed-in user. Their first name: `firstName(CURRENT_USER.person)`. */
export const CURRENT_USER = {
  person: PEOPLE.JL,
  email: "jamie@example.com",
  phone: "+1 (555) 010-0199",
  timeZone: "Europe/Berlin",
}

/** Teammates the user can add to CC on a request. */
export const TEAMMATES: readonly PersonId[] = ["AK", "SO"]

/** Agents online for live chat. */
export const AGENTS_ONLINE: readonly PersonId[] = ["RS", "MC", "DP"]
