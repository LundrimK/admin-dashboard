import { useState } from "react"
import { CheckCheck, Loader2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface BulkEditOption {
  value: string
  label: string
}

interface BulkEditBarProps {
  selectedCount: number
  onClear: () => void
  fieldLabel: string
  options: BulkEditOption[]
  onApply: (value: string) => void | Promise<void>
  isApplying?: boolean
  extraActions?: React.ReactNode
}

/**
 * A floating action bar that appears at the bottom of the viewport when
 * table rows are selected, offering a "Set <field> to..." bulk update plus
 * any extra actions (e.g. bulk delete) passed in by the page.
 */
export function BulkEditBar({
  selectedCount,
  onClear,
  fieldLabel,
  options,
  onApply,
  isApplying,
  extraActions,
}: BulkEditBarProps) {
  const [pendingValue, setPendingValue] = useState<string>("")

  if (selectedCount === 0) return null

  async function handleApply() {
    if (!pendingValue) return
    await onApply(pendingValue)
    setPendingValue("")
  }

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit max-w-[calc(100vw-2rem)] flex-wrap items-center gap-2 rounded-full border border-border bg-popover px-3 py-2 shadow-2xl animate-scale-in md:pl-4"
      )}
    >
      <div className="flex items-center gap-1.5 pr-1 text-sm font-medium text-foreground">
        <CheckCheck className="h-4 w-4 text-primary" />
        {selectedCount} selected
      </div>

      <div className="h-5 w-px bg-border" />

      <div className="flex items-center gap-1.5">
        <span className="hidden text-xs text-muted-foreground sm:inline">Set {fieldLabel} to</span>
        <Select value={pendingValue} onValueChange={setPendingValue}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue placeholder="Choose..." />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} className="text-xs capitalize">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button size="sm" className="h-8" onClick={handleApply} disabled={!pendingValue || isApplying}>
          {isApplying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Apply
        </Button>
      </div>

      {extraActions && (
        <>
          <div className="h-5 w-px bg-border" />
          {extraActions}
        </>
      )}

      <div className="h-5 w-px bg-border" />

      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-muted-foreground hover:text-foreground"
        onClick={onClear}
        aria-label="Clear selection"
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}
