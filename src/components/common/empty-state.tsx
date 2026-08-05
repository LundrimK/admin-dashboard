import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Inbox } from "lucide-react"

import { cn } from "@/lib/utils"
import { pickEmptyStateEgg } from "@/lib/empty-state-eggs"
import { EmptyStateIllustration } from "./empty-state-illustrations"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
  /**
   * When true, shows a small rotating illustration + playful quip above
   * the title. Use only for genuinely-empty "nothing here yet" states
   * (e.g. a brand-new report, an empty conversation list) — not for
   * "no results for your search/filter" states, which should keep their
   * precise, actionable copy instead. A stable seedKey (defaults to the
   * title) keeps the same egg showing for the life of the component
   * rather than changing on every re-render.
   */
  easterEgg?: boolean
  seedKey?: string
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  easterEgg = false,
  seedKey,
}: EmptyStateProps) {
  const egg = easterEgg ? pickEmptyStateEgg(seedKey ?? title) : null

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border px-6 py-16 text-center",
        className
      )}
    >
      {egg ? (
        <>
          <EmptyStateIllustration name={egg.illustration} className="h-16 w-16 text-muted-foreground" />
          <p className="text-xs text-muted-foreground/70">{egg.quip}</p>
        </>
      ) : (
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
      )}
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description && (
          <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
