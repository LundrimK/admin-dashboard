import { useEffect, useRef } from "react"
import { toast } from "sonner"

import { useNotificationStore } from "@/store"
import { generateLiveEvent } from "@/lib/live-events"

const MIN_INTERVAL_MS = 45_000
const MAX_INTERVAL_MS = 90_000

function randomInterval() {
  return MIN_INTERVAL_MS + Math.random() * (MAX_INTERVAL_MS - MIN_INTERVAL_MS)
}

/**
 * Simulates a live, active backend by periodically injecting a realistic
 * event into the notification store and surfacing a subtle toast — purely
 * client-side, no network calls. Mount once near the app root.
 */
export function useLiveActivitySimulator(enabled = true) {
  const addNotification = useNotificationStore((s) => s.addNotification)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!enabled) return

    function scheduleNext() {
      timeoutRef.current = setTimeout(() => {
        const event = generateLiveEvent()
        addNotification(event)
        toast(event.title, {
          description: event.message,
          duration: 4000,
        })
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
