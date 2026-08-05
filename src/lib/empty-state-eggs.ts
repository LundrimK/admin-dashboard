import type { IllustrationName } from "@/components/common/empty-state-illustrations"

export interface EmptyStateEgg {
  quip: string
  illustration: IllustrationName
}

/**
 * A pool of light, on-brand quips shown alongside a small illustration when
 * a list/table is genuinely empty (not "no results for your search" — that
 * case keeps its precise, helpful copy). One is picked per mount via
 * pickEmptyStateEgg, seeded by a stable key so the same page shows the same
 * egg for the length of a session rather than flickering between renders.
 */
const EMPTY_STATE_EGGS: EmptyStateEgg[] = [
  { quip: "Nothing to see here... yet.", illustration: "box" },
  { quip: "This space is intentionally blank. For now.", illustration: "ghost" },
  { quip: "We looked. It's empty. Truly empty.", illustration: "telescope" },
  { quip: "Take a break — there's nothing to do here.", illustration: "coffee" },
  { quip: "A blank slate, ready to grow.", illustration: "plant" },
]

/** Deterministically picks an egg based on a stable string key (e.g. the page name). */
export function pickEmptyStateEgg(seedKey: string): EmptyStateEgg {
  let hash = 0
  for (let i = 0; i < seedKey.length; i++) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) >>> 0
  }
  return EMPTY_STATE_EGGS[hash % EMPTY_STATE_EGGS.length]
}
