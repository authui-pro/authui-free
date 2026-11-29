import { cn } from "@/lib/utils"

import { GuideRow } from "../../../entities/guide"
import { firstName, PersonAvatar } from "../../../entities/person"
import { StatusBadge } from "../../../entities/request"
import { WorkspaceReply } from "../../../entities/workspace"
import { RECOMMENDED_GUIDES } from "../../../shared/api/guides"
import { AGENTS_ONLINE, CURRENT_USER, PEOPLE } from "../../../shared/api/people"
import { REQUESTS, SSO_REQUEST } from "../../../shared/api/requests"
import { STATUS } from "../../../shared/api/status"
import { HELP_CENTER_PAGES, HELP_CENTER_SEARCH } from "../../../shared/config/routes"
import { HelpCenterLink } from "../../../shared/lib/navigation"
import { SupportArt } from "../../../shared/ui/art/support-art"
import { IconTile } from "../../../shared/ui/icon-tile"
import { ChevronRightGlyph, TicketGlyph } from "../../../shared/ui/icons"
import { SectionTitle } from "../../../shared/ui/page-header"
import { SearchInput } from "../../../shared/ui/search-input"
import { buttonClass, CARD, FOCUS } from "../../../shared/ui/styles"
import { GuideCategories } from "../../../widgets/guide-categories"
import { HelpCenterShell } from "../../../widgets/shell"

// Copyright (c) 2026 AuthUI · help-center 1.0.0 · MIT License · https://authui.pro/license

const MORE = cn(
  buttonClass("ghost"),
  "text-muted-foreground hover:text-foreground -mr-2 px-2 sm:px-2",
)
const CONTACT_ROW =
  "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t pt-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
const CONTACT_ACTION = "col-span-full justify-self-start sm:col-span-1"

function Hero() {
  return (
    <section
      aria-labelledby="help-hero-title"
      className={cn(
        CARD,
        "relative grid items-center gap-6 overflow-hidden p-4 md:grid-cols-[minmax(0,1fr)_260px] md:px-5 md:py-6",
      )}
    >
      <div
        aria-hidden="true"
        className="bg-primary/10 pointer-events-none absolute -top-24 -right-24 size-96 rounded-full blur-3xl"
      />
      <div className="relative">
        <h1 id="help-hero-title" className="text-2xl font-semibold tracking-tight text-balance">
          Hi {firstName(CURRENT_USER.person)}, what can we help with?
        </h1>
        <p className="text-muted-foreground mt-1 mb-4">
          Search the guides, or open a request and talk to our team.
        </p>
        <form role="search" action={HELP_CENTER_SEARCH} className="relative">
          <SearchInput
            id="help-search"
            name="q"
            label="Search guides and your requests"
            placeholder="Search guides and requests"
            className="h-10"
          />
        </form>
      </div>
      <SupportArt className="relative hidden max-w-[260px] md:block" />
    </section>
  )
}

function Requests() {
  return (
    <section aria-labelledby="help-requests-title" className={cn(CARD, "min-w-0")}>
      <SectionTitle
        id="help-requests-title"
        title="My requests"
        className="px-4 pt-4 pb-3 md:px-5 md:pt-5"
        action={
          <HelpCenterLink href={HELP_CENTER_PAGES.requests.href} className={MORE}>
            View all
            <ChevronRightGlyph />
          </HelpCenterLink>
        }
      />
      <ul>
        {REQUESTS.slice(0, 3).map((request) => (
          <li key={request.id} className="border-t">
            <HelpCenterLink
              href={request.href}
              className={cn(
                FOCUS,
                "hover:bg-muted/50 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-4 py-3 focus-visible:ring-inset sm:grid-cols-[auto_minmax(0,1fr)_auto] md:px-5",
              )}
            >
              <span className="text-muted-foreground font-mono text-xs">#{request.id}</span>
              <span className="font-medium sm:line-clamp-2">{request.subject}</span>
              <StatusBadge
                status={request.status}
                className="col-start-2 justify-self-start sm:col-start-3 sm:row-start-1"
              />
              <span className="text-muted-foreground col-start-2 text-xs sm:col-end-4">
                {request.activity}
              </span>
            </HelpCenterLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Recommended() {
  return (
    <section aria-labelledby="help-recommended-title" className={cn(CARD, "p-4 md:p-5")}>
      <SectionTitle
        id="help-recommended-title"
        title="Recommended for your workspace"
        className="min-h-8"
      />
      <ul className="mt-1 grid sm:grid-cols-2 sm:gap-x-8">
        {RECOMMENDED_GUIDES.map((guide) => (
          <li key={guide.href} className="border-t">
            <GuideRow href={guide.href} title={guide.title} className="gap-3 py-2.5">
              <span className="text-muted-foreground hidden text-xs sm:inline">
                {guide.category}
              </span>
            </GuideRow>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ContactSupport() {
  const agents = AGENTS_ONLINE.map((id) => PEOPLE[id])
  const chatAgent = firstName(PEOPLE[SSO_REQUEST.agent])
  const others = agents.filter((person) => person.id !== SSO_REQUEST.agent).length
  return (
    <section aria-labelledby="help-contact-title" className={cn(CARD, "grid gap-3 p-4 md:p-5")}>
      <SectionTitle id="help-contact-title" title="Contact support" className="min-h-8" />
      <div className={CONTACT_ROW}>
        <span className="flex">
          {agents.map((person) => (
            <PersonAvatar
              key={person.id}
              person={person}
              label={person.name}
              className="ring-card -ml-1.5 size-7 ring-2 first:ml-0"
            />
          ))}
        </span>
        <span>
          <span className="block font-medium">Live chat</span>
          <span className="text-muted-foreground block text-xs">
            {chatAgent} is chatting with you about #{SSO_REQUEST.id}
            {others > 0 && ` · ${others} ${others === 1 ? "other" : "others"} online`}
          </span>
        </span>
        <HelpCenterLink
          href={HELP_CENTER_PAGES.chat.href}
          className={cn(buttonClass("outline"), CONTACT_ACTION)}
        >
          Continue chat
        </HelpCenterLink>
      </div>
      <div className={CONTACT_ROW}>
        <IconTile className="size-8">
          <TicketGlyph />
        </IconTile>
        <span>
          <span className="block font-medium">New request</span>
          <span className="text-muted-foreground block text-xs">
            <WorkspaceReply />
          </span>
        </span>
        <HelpCenterLink
          href={HELP_CENTER_PAGES["new-request"].href}
          className={cn(buttonClass("primary"), CONTACT_ACTION)}
        >
          New request
        </HelpCenterLink>
      </div>
      <HelpCenterLink
        href={HELP_CENTER_PAGES.status.href}
        className={cn(FOCUS, "group flex items-center gap-2 rounded-md border-t pt-3 text-[13px]")}
      >
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-500" />
        {STATUS.summary}
        <span className="text-primary ml-auto font-medium group-hover:underline">
          System status
        </span>
      </HelpCenterLink>
    </section>
  )
}

function BrowseGuides() {
  return (
    <section aria-labelledby="help-browse-title" className="grid gap-3">
      <SectionTitle
        id="help-browse-title"
        title="Browse guides"
        action={
          <HelpCenterLink href={HELP_CENTER_PAGES.guides.href} className={MORE}>
            All guides
            <ChevronRightGlyph />
          </HelpCenterLink>
        }
      />
      <GuideCategories />
    </section>
  )
}

/**
 * The Help Center's home for a signed-in customer: search, their recent requests, guides picked
 * for the workspace, ways to reach support and the system status.
 */
export function HelpCenterOverview() {
  return (
    <HelpCenterShell page="overview">
      <Hero />
      {/* Two cards of a similar height side by side; the guides take the full row below. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Requests />
        <ContactSupport />
      </div>
      <Recommended />
      <BrowseGuides />
    </HelpCenterShell>
  )
}
