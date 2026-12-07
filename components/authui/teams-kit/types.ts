// Copyright (c) 2026 AuthUI · shared file 03f85f1d · MIT License · https://authui.pro/license

export type Role = "owner" | "admin" | "member" | "billing" | "viewer" | "guest"

/** A time as your backend has it: a `Date`, an ISO string or epoch milliseconds. */
export type DateInput = Date | string | number

/** Someone with an account (or an invitee): what an avatar and a person line need. */
export interface Person {
  id: string
  name: string
  email: string
  /** A picture URL; without it the avatar shows initials. */
  avatarUrl?: string | null
}

export type MemberStatus = "active" | "suspended"

/** A person in an organization. */
export interface Member extends Person {
  role: Role
  status?: MemberStatus
  /** Names of the teams they are in. */
  teams?: readonly string[]
  joinedAt?: DateInput
  lastActiveAt?: DateInput | null
  /** How they sign in: "SSO", "Magic link", "Passkey"… */
  signIn?: string
  /** Guests: when their access ends. */
  accessUntil?: DateInput | null
}

export type InvitationStatus = "pending" | "accepted" | "expired" | "revoked" | "declined"

export interface Invitation {
  id: string
  email: string
  role: Role
  status: InvitationStatus
  /** The invitee's account, when one already exists (avatar, name). */
  person?: Person | null
  invitedBy?: string
  sentAt?: DateInput
  expiresAt?: DateInput
  teams?: readonly string[]
}

/** An organization's tile colour when it has no logo (see `OrgAvatar`). */
export type OrgTone = "inverted" | "neutral" | "indigo" | "amber" | "emerald" | "rose" | "sky"

export interface Org {
  id: string
  name: string
  /** URL part: app.example.com/<slug>. */
  slug: string
  logoUrl?: string | null
  tone?: OrgTone
  /** Plan name as you sell it: "Team", "Pro", "Free". */
  plan?: string
  memberCount?: number
  /** The viewer's role in it. */
  role?: Role
}

export interface Team {
  id: string
  name: string
  description?: string
  lead?: Person | null
  members?: readonly Person[]
  memberCount?: number
  visibility?: "open" | "invite" | "private"
  archivedAt?: DateInput | null
}

export type DomainStatus = "verified" | "pending" | "failed"

export interface Domain {
  id: string
  name: string
  status: DomainStatus
  verifiedAt?: DateInput | null
  /** What a new person with this email domain can do. */
  autoJoin?: "join" | "request" | "off"
}

/** Seats of the plan: members hold one each, pending invitations hold one too, guests none. */
export interface Seats {
  used: number
  pending?: number
  total: number
}
