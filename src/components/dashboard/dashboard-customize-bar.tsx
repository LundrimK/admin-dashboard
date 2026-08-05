import { LayoutGrid, RotateCcw, Check, Eye } from "lucide-react"
import { toast } from "sonner"

import type { DashboardWidgetId } from "@/types"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useDashboardLayoutStore } from "@/store"
import { cn } from "@/lib/utils"

const WIDGET_LABELS: Record<DashboardWidgetId, string> = {
  insights: "Insights",
  "revenue-chart": "Revenue overview",
  "category-chart": "Products by category",
  "recent-orders": "Recent orders",
  "activity-feed": "Recent activity",
  "top-products": "Top selling products",
}

export function DashboardCustomizeBar() {
  const { layout, isCustomizing, setCustomizing, toggleVisibility, resetLayout } = useDashboardLayoutStore()
  const hiddenWidgets = layout.filter((w) => !w.visible)

  function handleToggleCustomize() {
    if (isCustomizing) {
      toast.success("Dashboard layout saved")
    }
    setCustomizing(!isCustomizing)
  }

  function handleReset() {
    resetLayout()
    toast.success("Dashboard layout reset to default")
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-lg border p-3 transition-colors sm:flex-row sm:items-center sm:justify-between",
        isCustomizing ? "border-primary/40 bg-primary/5" : "border-border"
      )}
    >
      <div className="flex items-center gap-2">
        <LayoutGrid className="h-4 w-4 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          {isCustomizing
            ? "Drag widgets to reorder, or click the eye icon to hide one."
            : "Customize your dashboard \u2014 reorder or hide widgets to fit your workflow."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isCustomizing && hiddenWidgets.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {hiddenWidgets.map((w) => (
              <button
                key={w.id}
                onClick={() => toggleVisibility(w.id)}
                className="focus-ring group flex items-center gap-1 rounded-full"
              >
                <Badge variant="outline" className="gap-1 transition-colors group-hover:border-primary group-hover:text-primary">
                  <Eye className="h-3 w-3" />
                  {WIDGET_LABELS[w.id]}
                </Badge>
              </button>
            ))}
          </div>
        )}
        {isCustomizing && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
        <Button variant={isCustomizing ? "default" : "outline"} size="sm" onClick={handleToggleCustomize}>
          {isCustomizing ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Done
            </>
          ) : (
            <>
              <LayoutGrid className="h-3.5 w-3.5" />
              Customize
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
