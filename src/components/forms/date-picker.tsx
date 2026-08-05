import { CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/format"

interface DatePickerProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  min?: string
  max?: string
}

/**
 * A lightweight date picker built on the native <input type="date">, styled
 * to match the design system. Avoids pulling in a heavy calendar dependency
 * while still providing full keyboard and mobile OS picker support.
 */
export function DatePicker({ value, onChange, placeholder = "Select date", className, min, max }: DatePickerProps) {
  return (
    <div className={cn("relative", className)}>
      <input
        type="date"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        className={cn(
          "focus-ring peer h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 pr-9 text-sm shadow-sm transition-colors [color-scheme:light] dark:[color-scheme:dark]",
          "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:h-9 [&::-webkit-calendar-picker-indicator]:w-9 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
        )}
      />
      <CalendarIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      {!value && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          {placeholder}
        </span>
      )}
      {value && (
        <span className="pointer-events-none absolute left-3 top-1/2 hidden -translate-y-1/2 text-sm sm:hidden">
          {formatDate(value)}
        </span>
      )}
    </div>
  )
}
