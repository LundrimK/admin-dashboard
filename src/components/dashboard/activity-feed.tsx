import { UserPlus, Pencil, Trash2, LogIn, MessageSquare, Settings } from "lucide-react"

import type { ActivityItem } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatRelativeTime, getInitials } from "@/lib/format"
import { cn } from "@/lib/utils"

const TYPE_ICON = {
  create: UserPlus,
  update: Pencil,
  delete: Trash2,
  login: LogIn,
  comment: MessageSquare,
  system: Settings,
}

const TYPE_COLOR = {
  create: "bg-success/10 text-success",
  update: "bg-primary/10 text-primary",
  delete: "bg-destructive/10 text-destructive",
  login: "bg-secondary text-secondary-foreground",
  comment: "bg-warning/10 text-warning",
  system: "bg-secondary text-muted-foreground",
}

interface ActivityFeedProps {
  items: ActivityItem[]
  maxItems?: number
}

export function ActivityFeed({ items, maxItems = 8 }: ActivityFeedProps) {
  const visible = items.slice(0, maxItems)

  return (
    <div className="space-y-0">
      {visible.map((item, i) => {
        const Icon = TYPE_ICON[item.type]
        const isLast = i === visible.length - 1

        return (
          <div key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast && (
              <span className="absolute left-[15px] top-8 h-[calc(100%-20px)] w-px bg-border" />
            )}
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                TYPE_COLOR[item.type]
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="flex min-w-0 flex-1 items-start justify-between gap-2 pt-1">
              <div className="min-w-0">
                <p className="text-sm text-foreground">
                  <span className="font-medium">{item.actor}</span>{" "}
                  <span className="text-muted-foreground">{item.action}</span>{" "}
                  {item.target && <span className="font-medium">{item.target}</span>}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatRelativeTime(item.timestamp)}
                </p>
              </div>
              {item.actorAvatar && (
                <Avatar className="h-6 w-6 shrink-0">
                  <AvatarImage src={item.actorAvatar} alt={item.actor} />
                  <AvatarFallback className="text-[10px]">{getInitials(item.actor)}</AvatarFallback>
                </Avatar>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
