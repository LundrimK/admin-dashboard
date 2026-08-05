import { useEffect, useRef } from "react"

import { usePresenceStore } from "@/store"

const MIN_INTERVAL_MS = 20_000
const MAX_INTERVAL_MS = 40_000

function randomInterval() {
  return MIN_INTERVAL_MS + Math.random() * (MAX_INTERVAL_MS - MIN_INTERVAL_MS)
}

/**
 * Periodically moves simulated teammates between routes so presence
 * indicators feel organic rather than static. Mount once near the app root,
 * gated by the same liveMode flag as the activity simulator.
 */
export function usePresenceSimulator(enabled = true) {
  const shuffle = usePresenceStore((s) => s.shuffle)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!enabled) return

    function scheduleNext() {
      timeoutRef.current = setTimeout(() => {
        shuffle()
        scheduleNext()
      }, randomInterval())
    }

    scheduleNext()

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])
}
