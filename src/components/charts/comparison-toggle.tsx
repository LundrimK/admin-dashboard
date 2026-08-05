import { ArrowDownRight, ArrowUpRight, GitCompareArrows } from "lucide-react"

import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ComparisonToggleProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Percent change of current vs. previous period total, if known. */
  deltaPercent?: number
  id?: string
}

/**
 * A labeled switch to enable "vs. previous period" comparison mode on a
 * chart, plus an inline delta badge once comparison is on and a delta is
 * available.
 */
export function ComparisonToggle({ checked, onCheckedChange, deltaPercent, id = "compare-toggle" }: ComparisonToggleProps) {
  return (
    <div className="flex items-center gap-2">
      {checked && typeof deltaPercent === "number" && (
        <Badge
          variant={deltaPercent >= 0 ? "success" : "destructive"}
          className="gap-1"
        >
          {deltaPercent >= 0 ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {Math.abs(deltaPercent).toFixed(1)}% vs last period
        </Badge>
      )}
      <div className="flex items-center gap-1.5">
        <GitCompareArrows className={cn("h-3.5 w-3.5", checked ? "text-primary" : "text-muted-foreground")} />
        <Label htmlFor={id} className="cursor-pointer text-xs font-normal text-muted-foreground">
          Compare
        </Label>
        <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} className="scale-90" />
      </div>
    </div>
  )
}
