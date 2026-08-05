import { useMemo } from "react"
import { History } from "lucide-react"

import type { CommentableResourceType } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useActivityCursorStore, selectLatestTouch, selectRecentTouches } from "@/store"
import { formatRelativeTime, getInitials } from "@/lib/format"

interface ActivityCursorStripProps {
  resourceType: CommentableResourceType
  resourceId: string
}

/**
 * A compact strip showing who last touched this specific record and when,
 * plus a hoverable trail of the most recent touches. Prefers real
 * in-session activity (status changes, edits, comments) and falls back to
 * a deterministic seeded touch so it's never empty.
 */
export function ActivityCursorStrip({ resourceType, resourceId }: ActivityCursorStripProps) {
  // Select the raw touches array (stable reference until it actually
  // changes) and derive locally — calling a selector that returns a
  // freshly-computed value on every call causes Zustand to think state
  // changed on every render, leading to an infinite update loop.
  const touches = useActivityCursorStore((s) => s.touches)

  const latest = useMemo(
    () => selectLatestTouch(touches, resourceType, resourceId),
    [touches, resourceType, resourceId]
  )
  const recent = useMemo(
    () => selectRecentTouches(touches, resourceType, resourceId, 5),
    [touches, resourceType, resourceId]
  )

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <History className="h-3 w-3 shrink-0" />
          <Avatar className="h-4 w-4 shrink-0">
            <AvatarImage src={latest.actorAvatar} alt={latest.actorName} />
            <AvatarFallback className="text-[7px]">{getInitials(latest.actorName)}</AvatarFallback>
          </Avatar>
          <span className="truncate">
            <span className="font-medium text-foreground">{latest.actorName}</span> {latest.action}{" "}
            {formatRelativeTime(latest.timestamp)}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent align="start" className="w-64 p-0">
        <div className="divide-y divide-border/50">
          {recent.map((touch) => (
            <div key={touch.id} className="flex items-center gap-2 px-3 py-2">
              <Avatar className="h-5 w-5 shrink-0">
                <AvatarImage src={touch.actorAvatar} alt={touch.actorName} />
                <AvatarFallback className="text-[8px]">{getInitials(touch.actorName)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 truncate text-xs">
                <span className="font-medium">{touch.actorName}</span> {touch.action}
              </span>
              <span className="shrink-0 text-[10px] text-background/70">{formatRelativeTime(touch.timestamp)}</span>
            </div>
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  )
}
