import { useMemo } from "react"
import { useLocation } from "react-router-dom"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { usePresenceStore } from "@/store"
import { getInitials } from "@/lib/format"

/**
 * Shows stacked avatars of simulated teammates currently "viewing" the
 * current route, giving the dashboard a live, multiplayer feel. Purely
 * client-side — driven by usePresenceSimulator mounted at the layout root.
 */
export function PresenceIndicator() {
  const location = useLocation()
  // Select the raw presence array (a stable reference until it actually
  // changes) and filter it locally — calling a selector that returns a
  // freshly-filtered array on every call causes Zustand to think state
  // changed on every render, leading to an infinite update loop.
  const presence = usePresenceStore((s) => s.presence)
  const viewers = useMemo(
    () => presence.filter((p) => p.route === location.pathname),
    [presence, location.pathname]
  )

  if (viewers.length === 0) return null

  return (
    <div className="hidden items-center sm:flex">
      <div className="flex -space-x-2">
        {viewers.slice(0, 3).map((viewer) => (
          <Tooltip key={viewer.id}>
            <TooltipTrigger asChild>
              <Avatar className="h-6 w-6 border-2 border-background ring-0 transition-transform hover:z-10 hover:-translate-y-0.5">
                <AvatarImage
                  src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(viewer.avatarSeed)}`}
                  alt={viewer.name}
                />
                <AvatarFallback className="text-[9px]">{getInitials(viewer.name)}</AvatarFallback>
              </Avatar>
            </TooltipTrigger>
            <TooltipContent>{viewer.name} is also viewing this page</TooltipContent>
          </Tooltip>
        ))}
        {viewers.length > 3 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-secondary text-[9px] font-medium text-muted-foreground">
                +{viewers.length - 3}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {viewers
                .slice(3)
                .map((v) => v.name)
                .join(", ")}{" "}
              also viewing
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  )
}
