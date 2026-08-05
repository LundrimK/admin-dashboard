import { toast } from "sonner"

import { useUiStore } from "@/store"
import { useFeatureFlag } from "@/store/feature-flags-store"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export function LiveModeToggle() {
  const { liveMode, setLiveMode } = useUiStore()
  const liveActivityFlagEnabled = useFeatureFlag("live_activity")

  function toggle() {
    const next = !liveMode
    setLiveMode(next)
    toast(next ? "Live activity resumed" : "Live activity paused")
  }

  if (!liveActivityFlagEnabled) return null

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={toggle}
          data-tour="live-toggle"
          className="focus-ring hidden items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover sm:flex"
        >
          <span className="relative flex h-1.5 w-1.5">
            {liveMode && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
            )}
            <span
              className={cn(
                "relative inline-flex h-1.5 w-1.5 rounded-full",
                liveMode ? "bg-success" : "bg-muted-foreground/40"
              )}
            />
          </span>
          {liveMode ? "Live" : "Paused"}
        </button>
      </TooltipTrigger>
      <TooltipContent>
        {liveMode ? "Live activity simulation is on \u2014 click to pause" : "Click to resume live activity"}
      </TooltipContent>
    </Tooltip>
  )
}
