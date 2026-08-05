import * as React from "react"

import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface CharacterCounterTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  maxLength: number
}

export const CharacterCounterTextarea = React.forwardRef<
  HTMLTextAreaElement,
  CharacterCounterTextareaProps
>(({ maxLength, value, onChange, className, ...props }, ref) => {
  const length = typeof value === "string" ? value.length : 0
  const isNearLimit = length > maxLength * 0.9
  const isOverLimit = length > maxLength

  return (
    <div className="space-y-1">
      <Textarea
        ref={ref}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        className={cn(className)}
        {...props}
      />
      <p
        className={cn(
          "text-right text-xs text-muted-foreground",
          isNearLimit && "text-warning",
          isOverLimit && "text-destructive"
        )}
      >
        {length} / {maxLength}
      </p>
    </div>
  )
})
CharacterCounterTextarea.displayName = "CharacterCounterTextarea"
