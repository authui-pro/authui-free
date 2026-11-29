"use client"

import { useEffect, useState, type ReactNode } from "react"

// Copyright (c) 2026 AuthUI · shared file ae1afe1f · MIT License · https://authui.pro/license

/** A chat message beside the limit. `content` is the answer as you render it; default `text`. */
export interface QuotaMessage {
  id: string
  from: "user" | "assistant"
  text: string
  content?: ReactNode
}

/** A plan comparison row: the feature, then the current plan's and the next plan's value. */
export interface PlanCompareRow {
  label: string
  current: string
  next: string
}

/** A pack offered when the credits ran out. Prices in dollars. */
export interface QuotaPack {
  credits: number
  price: number
}

export const formatCredits = (credits: number) => credits.toLocaleString("en-US")

export const formatUsd = (dollars: number) =>
  dollars.toLocaleString("en-US", { style: "currency", currency: "USD" })

/**
 * Milliseconds left until `resetAt`, ticking every second while `live` (off: computed once, e.g.
 * for a static screenshot). Never below 0.
 */
export function useCountdown(resetAt: Date | string | number, live = true) {
  const target = new Date(resetAt).getTime()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [live])
  return Math.max(0, target - now)
}

/** Hours, minutes and seconds in a span of time. */
export function splitTime(ms: number) {
  const seconds = Math.floor(ms / 1000)
  return {
    hours: Math.floor(seconds / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  }
}

/** "in 13 h 15 m" (`short`) or "in 7 hours" (whole hours, minutes under one hour). */
export function timeLeft(ms: number, style: "short" | "hours" = "short") {
  const { hours, minutes } = splitTime(ms)
  if (style === "hours") {
    if (hours >= 1) return `in ${String(hours)} ${hours === 1 ? "hour" : "hours"}`
    return `in ${String(Math.max(1, minutes))} min`
  }
  return hours > 0 ? `in ${String(hours)} h ${String(minutes)} m` : `in ${String(minutes)} m`
}
