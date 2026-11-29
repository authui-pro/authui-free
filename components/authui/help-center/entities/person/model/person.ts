import type { Person } from "../../../shared/api/people"

// Copyright (c) 2026 AuthUI · shared file b4e5f3ec · MIT License · https://authui.pro/license

/** A person's first name ("Dana"). */
export function firstName(person: Person): string {
  return person.name.split(" ")[0] ?? person.name
}
