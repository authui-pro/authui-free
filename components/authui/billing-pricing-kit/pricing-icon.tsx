import { CheckIcon, UserIcon, UsersIcon, Building2Icon, ArrowRightIcon, ArrowLeftIcon, MinusIcon, PlusIcon, InfoIcon, CalendarIcon, CircleAlertIcon, RocketIcon, SearchIcon, ShieldIcon, ZapIcon, KeyRoundIcon, ShieldCheckIcon, FileTextIcon, LockIcon, MailIcon, ChevronDownIcon, SparklesIcon, MessageCircleIcon, LoaderCircleIcon, ChartColumnIcon, TrendingUpIcon, CircleCheckIcon, PencilIcon, CrownIcon, XIcon } from "lucide-react"
// Copyright (c) 2026 AuthUI · shared file bcec487f · MIT License · https://authui.pro/license

/** The icons the pricing blocks use, by name. */
export type PricingIconName =
  | "check"
  | "user"
  | "users"
  | "building"
  | "arrowRight"
  | "arrowLeft"
  | "minus"
  | "plus"
  | "info"
  | "calendar"
  | "alert"
  | "rocket"
  | "search"
  | "shield"
  | "zap"
  | "key"
  | "shieldCheck"
  | "file"
  | "lock"
  | "mail"
  | "chevronDown"
  | "sparkles"
  | "support"
  | "loader"
  | "chart"
  | "trend"
  | "circleCheck"
  | "pencil"
  | "crown"
  | "x"

/** One of the pricing icons; size it with `className` (e.g. `size-4`). */
export function PricingIcon({ name, className }: { name: PricingIconName; className?: string }) {
  switch (name) {
    case "check":
      return (
        <CheckIcon className={className} />
      )
    case "user":
      return (
        <UserIcon className={className} />
      )
    case "users":
      return (
        <UsersIcon className={className} />
      )
    case "building":
      return (
        <Building2Icon className={className} />
      )
    case "arrowRight":
      return (
        <ArrowRightIcon className={className} />
      )
    case "arrowLeft":
      return (
        <ArrowLeftIcon className={className} />
      )
    case "minus":
      return (
        <MinusIcon className={className} />
      )
    case "plus":
      return (
        <PlusIcon className={className} />
      )
    case "info":
      return (
        <InfoIcon className={className} />
      )
    case "calendar":
      return (
        <CalendarIcon className={className} />
      )
    case "alert":
      return (
        <CircleAlertIcon className={className} />
      )
    case "rocket":
      return (
        <RocketIcon className={className} />
      )
    case "search":
      return (
        <SearchIcon className={className} />
      )
    case "shield":
      return (
        <ShieldIcon className={className} />
      )
    case "zap":
      return (
        <ZapIcon className={className} />
      )
    case "key":
      return (
        <KeyRoundIcon className={className} />
      )
    case "shieldCheck":
      return (
        <ShieldCheckIcon className={className} />
      )
    case "file":
      return (
        <FileTextIcon className={className} />
      )
    case "lock":
      return (
        <LockIcon className={className} />
      )
    case "mail":
      return (
        <MailIcon className={className} />
      )
    case "chevronDown":
      return (
        <ChevronDownIcon className={className} />
      )
    case "sparkles":
      return (
        <SparklesIcon className={className} />
      )
    case "support":
      return (
        <MessageCircleIcon className={className} />
      )
    case "loader":
      return (
        <LoaderCircleIcon className={className} />
      )
    case "chart":
      return (
        <ChartColumnIcon className={className} />
      )
    case "trend":
      return (
        <TrendingUpIcon className={className} />
      )
    case "circleCheck":
      return (
        <CircleCheckIcon className={className} />
      )
    case "pencil":
      return (
        <PencilIcon className={className} />
      )
    case "crown":
      return (
        <CrownIcon className={className} />
      )
    case "x":
      return (
        <XIcon className={className} />
      )
  }
}
