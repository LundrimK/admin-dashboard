import { useState } from "react"
import { GripVertical, Trash2 } from "lucide-react"

import type { ReportBlock } from "@/types"
import { cn } from "@/lib/utils"
import { BLOCK_MAP } from "./report-block-registry"
import { ReportBlockRenderer } from "./report-block-renderer"

interface ReportCanvasBlockProps {
  block: ReportBlock
  isSelected: boolean
  onSelect: () => void
  onRemove: () => void
  onReorder: (fromId: string, toId: string) => void
}

export function ReportCanvasBlock({ block, isSelected, onSelect, onRemove, onReorder }: ReportCanvasBlockProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const def = BLOCK_MAP[block.type]

  return (
    <div
      onClick={onSelect}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", block.id)
        e.dataTransfer.effectAllowed = "move"
        setIsDragging(true)
      }}
      onDragEnd={() => setIsDragging(false)}
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragOver(true)
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setIsDragOver(false)
        const fromId = e.dataTransfer.getData("text/plain")
        if (fromId && fromId !== block.id) onReorder(fromId, block.id)
      }}
      className={cn(
        "group relative cursor-pointer rounded-lg border p-4 transition-all",
        isSelected ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/40",
        isDragging && "opacity-40",
        isDragOver && "ring-2 ring-primary ring-offset-2 ring-offset-background"
      )}
    >
      <div className="pointer-events-none absolute -top-2.5 left-3 flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
        {def.label}
      </div>

      <div className="absolute -right-2.5 -top-2.5 z-10 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <span className="flex h-6 w-6 cursor-grab items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm active:cursor-grabbing">
          <GripVertical className="h-3 w-3" />
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="focus-ring flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-destructive"
          aria-label="Remove block"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      <ReportBlockRenderer block={block} />
    </div>
  )
}
