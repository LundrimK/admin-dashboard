import { useMemo } from "react"
import { Link } from "react-router-dom"
import { History } from "lucide-react"

import type { Customer } from "@/types"
import { EmptyState } from "@/components/common/empty-state"
import { buildCustomerTimeline, type TimelineEventType } from "@/lib/customer-timeline"
import { formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"

interface CustomerTimelineProps {
  customer: Customer
}

const TYPE_COLORS: Record<TimelineEventType, string> = {
  order: "bg-primary/10 text-primary",
  invoice: "bg-success/10 text-success",
  ticket: "bg-warning/10 text-warning",
  comment: "bg-secondary text-secondary-foreground",
  touch: "bg-secondary text-muted-foreground",
  joined: "bg-primary/10 text-primary",
}

export function CustomerTimeline({ customer }: CustomerTimelineProps) {
  const events = useMemo(() => buildCustomerTimeline(customer), [customer])

  if (events.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No activity yet"
        description="Nothing recorded for this customer yet."
        className="py-8"
        easterEgg
        seedKey={customer.id}
      />
    )
  }

  return (
    <div className="space-y-0">
      {events.map((event, i) => {
        const Icon = event.icon
        const isLast = i === events.length - 1
        const content = (
          <div className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast && <span className="absolute left-[15px] top-8 h-[calc(100%-20px)] w-px bg-border" />}
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                TYPE_COLORS[event.type]
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-sm font-medium text-foreground">{event.title}</p>
              {event.description && (
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{event.description}</p>
              )}
              <p className="mt-0.5 text-xs text-muted-foreground">{formatRelativeTime(event.timestamp)}</p>
            </div>
          </div>
        )

        if (event.href) {
          return (
            <Link key={event.id} to={event.href} className="focus-ring block rounded-md transition-colors hover:bg-surface-hover">
              {content}
            </Link>
          )
        }

        return <div key={event.id}>{content}</div>
      })}
    </div>
  )
}
