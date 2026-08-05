import { Check } from "lucide-react"

import { ACCENT_COLORS } from "@/lib/accent-colors"
import { useThemeStore } from "@/store"
import { cn } from "@/lib/utils"

export function AccentColorPicker() {
  const { accentColor, setAccentColor } = useThemeStore()

  return (
    <div className="flex flex-wrap gap-3">
      {ACCENT_COLORS.map((color) => {
        const isActive = accentColor === color.id
        return (
          <button
            key={color.id}
            onClick={() => setAccentColor(color.id)}
            className="focus-ring flex flex-col items-center gap-1.5"
            aria-label={`Use ${color.label} accent color`}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full ring-2 ring-offset-2 ring-offset-background transition-all",
                isActive ? "ring-foreground" : "ring-transparent hover:ring-border"
              )}
              style={{ backgroundColor: color.swatch }}
            >
              {isActive && <Check className="h-4 w-4 text-white drop-shadow" />}
            </span>
            <span className="text-[11px] text-muted-foreground">{color.label}</span>
          </button>
        )
      })}
    </div>
  )
}
