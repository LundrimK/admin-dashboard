import { useState, type ReactNode } from "react"
import { EyeOff, GripVertical } from "lucide-react"

import type { DashboardWidgetId } from "@/types"
import { Button } from "@/components/ui/button"
import { useDashboardLayoutStore } from "@/store"
import { cn } from "@/lib/utils"

interface DraggableWidgetProps {
  id: DashboardWidgetId
  children: ReactNode
  className?: string
}

/**
 * Wraps a dashboard card so it can be reordered via native HTML5
 * drag-and-drop and hidden via the customization toolbar, when the
 * dashboard is in "customize" mode. Renders children unmodified otherwise.
 */
export function DraggableWidget({ id, children, className }: DraggableWidgetProps) {
  const { isCustomizing, reorder, toggleVisibility } = useDashboardLayoutStore()
  const [isDragging, setIsDragging] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)

  if (!isCustomizing) {
    return <div className={className}>{children}</div>
  }

  return (
    <div
      className={cn(
        "relative rounded-lg transition-all",
        isDragging && "opacity-40",
        isDragOver && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        className
      )}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", id)
        e.dataTransfer.effectAllowed = "move"
        setIsDragging(true)
      }}
      onDragEnd={() => setIsDragging(false)}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = "move"
        setIsDragOver(true)
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setIsDragOver(false)
        const fromId = e.dataTransfer.getData("text/plain") as DashboardWidgetId
        if (fromId && fromId !== id) reorder(fromId, id)
      }}
    >
      <div className="pointer-events-none absolute -inset-1 rounded-xl border-2 border-dashed border-primary/30" />
      <div className="absolute -top-3 left-3 z-10 flex items-center gap-1 rounded-full border border-border bg-popover px-1.5 py-1 shadow-sm">
        <span className="flex h-5 w-5 cursor-grab items-center justify-center text-muted-foreground active:cursor-grabbing">
          <GripVertical className="h-3.5 w-3.5" />
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5 text-muted-foreground hover:text-destructive"
          onClick={() => toggleVisibility(id)}
          aria-label="Hide widget"
        >
          <EyeOff className="h-3 w-3" />
        </Button>
      </div>
      <div className="cursor-default">{children}</div>
    </div>
  )
}
