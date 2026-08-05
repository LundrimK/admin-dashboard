import { CheckCircle2, History } from "lucide-react"

import type { AutomationRunLogEntry } from "@/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { EmptyState } from "@/components/common/empty-state"
import { Badge } from "@/components/ui/badge"
import { formatRelativeTime } from "@/lib/format"

interface RunLogPanelProps {
  entries: AutomationRunLogEntry[]
}

export function RunLogPanel({ entries }: RunLogPanelProps) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No runs yet"
        description='Click "Run now" on any automation to simulate it against your live data and see results here.'
        className="py-10"
        easterEgg
        seedKey="automation-run-log"
      />
    )
  }

  return (
    <ScrollArea className="h-96">
      <div className="space-y-3 pr-3">
        {entries.map((entry) => (
          <div key={entry.id} className="rounded-md border border-border p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <div>
                  <p className="text-sm font-medium text-foreground">{entry.automationName}</p>
                  <p className="text-xs text-muted-foreground">
                    Matched <span className="font-medium text-foreground">{entry.matchedRecordLabel}</span>
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {formatRelativeTime(entry.timestamp)}
              </span>
            </div>
            <div className="ml-6 mt-2 flex flex-wrap gap-1.5">
              {entry.actionsExecuted.map((action, i) => (
                <Badge key={i} variant="outline" className="text-[11px] font-normal">
                  {action}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
