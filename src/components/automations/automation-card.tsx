import { ArrowRight, MoreHorizontal, Pencil, Play, Trash2, Zap } from "lucide-react"

import type { Automation } from "@/types"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  TRIGGER_LABELS,
  FIELD_LABELS,
  OPERATOR_LABELS,
  ACTION_TYPE_LABELS,
} from "@/lib/automation-engine"
import { TRIGGER_ICONS, ACTION_ICONS } from "./trigger-icon"
import { formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"

interface AutomationCardProps {
  automation: Automation
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
  onRun: () => void
  isRunning?: boolean
}

export function AutomationCard({ automation, onToggle, onEdit, onDelete, onRun, isRunning }: AutomationCardProps) {
  const TriggerIcon = TRIGGER_ICONS[automation.trigger]

  return (
    <Card className={cn("transition-opacity", !automation.enabled && "opacity-60")}>
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
              automation.enabled ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
            )}
          >
            <TriggerIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground">{automation.name}</p>
            <p className="text-sm text-muted-foreground">{automation.description}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Switch checked={automation.enabled} onCheckedChange={onToggle} aria-label="Enable automation" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Automation actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Flow visualization: Trigger -> Conditions -> Actions */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-secondary/30 p-2.5 text-xs">
          <Badge variant="outline" className="gap-1 bg-background">
            <Zap className="h-3 w-3" />
            {TRIGGER_LABELS[automation.trigger]}
          </Badge>

          {automation.conditions.length > 0 && (
            <>
              <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground/50" />
              {automation.conditions.map((c, i) => (
                <span key={c.id} className="flex items-center gap-1.5">
                  {i > 0 && (
                    <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                      {automation.conditionLogic === "all" ? "and" : "or"}
                    </span>
                  )}
                  <Badge variant="outline" className="bg-background font-mono text-[11px]">
                    {FIELD_LABELS[c.field]} {OPERATOR_LABELS[c.operator]} {c.value}
                  </Badge>
                </span>
              ))}
            </>
          )}

          <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground/50" />
          {automation.actions.map((a) => {
            const ActionIcon = ACTION_ICONS[a.type]
            return (
              <Badge key={a.id} className="gap-1">
                <ActionIcon className="h-3 w-3" />
                {ACTION_TYPE_LABELS[a.type]}
              </Badge>
            )
          })}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {automation.runCount} runs &middot;{" "}
            {automation.lastRunAt ? `last ran ${formatRelativeTime(automation.lastRunAt)}` : "never run"}
          </p>
          <Button variant="outline" size="sm" onClick={onRun} disabled={isRunning}>
            <Play className="h-3.5 w-3.5" />
            {isRunning ? "Running..." : "Run now"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
