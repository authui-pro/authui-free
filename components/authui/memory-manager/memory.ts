/** One fact the assistant remembers about a person. */
// Copyright (c) 2026 AuthUI · shared file 9adde74c · MIT License · https://authui.pro/license

export interface Memory {
  id: string
  /** The fact itself: "Prefers bullet-point answers". */
  text: string
  /** When it was saved, as you show dates ("Nov 26, 2026", "Today"). */
  savedAt?: string
  /** Where it came from: "From chat “Q4 churn analysis”", "Added by you". */
  source?: string
}

/** How many memories a person can keep, unless you pass another `limit`. */
export const MEMORY_LIMIT = 100

/** "4 of 100 memories", "1 of 100 memories". */
export function memoryCount(count: number, limit: number) {
  return `${count.toLocaleString("en-US")} of ${limit.toLocaleString("en-US")} memories`
}

/** The list without one memory. */
export function withoutMemory(memories: readonly Memory[], id: string) {
  return memories.filter((memory) => memory.id !== id)
}

/** The list with a memory put back where it was (by its place in `order`), or first. */
export function withMemory(memories: readonly Memory[], memory: Memory, order: readonly Memory[]) {
  if (memories.some((item) => item.id === memory.id)) return [...memories]
  const rank = (item: Memory) => order.findIndex((other) => other.id === item.id)
  return [...memories, memory].sort((a, b) => rank(a) - rank(b))
}
