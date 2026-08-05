import { create } from "zustand"

import type { CommentableResourceType, RecordTouch } from "@/types"
import { getSeededTouch } from "@/data/activity-cursors"

interface ActivityCursorState {
  touches: RecordTouch[]
  recordTouch: (touch: Omit<RecordTouch, "id" | "timestamp">) => void
}

export const useActivityCursorStore = create<ActivityCursorState>()((set, get) => ({
  touches: [],

  recordTouch: (touch) => {
    const newTouch: RecordTouch = {
      ...touch,
      id: `TOUCH-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    }
    set({ touches: [newTouch, ...get().touches].slice(0, 500) })
  },
}))

/**
 * Pure derivation helpers, meant to be called from a component's useMemo
 * against the raw `touches` array (selected once via
 * `useActivityCursorStore(s => s.touches)`) rather than as store selectors.
 * A Zustand selector that returns a freshly-computed array/object on every
 * call causes React to think state changed on every render, leading to an
 * infinite update loop — these must stay outside the store.
 */
export function selectLatestTouch(
  touches: RecordTouch[],
  resourceType: CommentableResourceType,
  resourceId: string
): RecordTouch {
  const sessionTouches = touches
    .filter((t) => t.resourceType === resourceType && t.resourceId === resourceId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  return sessionTouches[0] ?? getSeededTouch(resourceType, resourceId)
}

export function selectRecentTouches(
  touches: RecordTouch[],
  resourceType: CommentableResourceType,
  resourceId: string,
  limit = 5
): RecordTouch[] {
  const sessionTouches = touches
    .filter((t) => t.resourceType === resourceType && t.resourceId === resourceId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  if (sessionTouches.length >= limit) return sessionTouches.slice(0, limit)

  const fallback = getSeededTouch(resourceType, resourceId)
  return [...sessionTouches, fallback].slice(0, limit)
}
