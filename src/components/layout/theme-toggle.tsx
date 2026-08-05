import { Moon, Sun, Monitor } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useThemeStore, useAchievementStore } from "@/store"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useThemeStore()
  const unlock = useAchievementStore((s) => s.unlock)

  function handleSetTheme(next: "light" | "dark" | "system") {
    setTheme(next)
    unlock("theme_explorer")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Toggle theme">
          {resolvedTheme === "dark" ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onClick={() => handleSetTheme("light")}>
          <Sun className="h-4 w-4" />
          Light
          {theme === "light" && <span className={cn("ml-auto h-1.5 w-1.5 rounded-full bg-primary")} />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleSetTheme("dark")}>
          <Moon className="h-4 w-4" />
          Dark
          {theme === "dark" && <span className={cn("ml-auto h-1.5 w-1.5 rounded-full bg-primary")} />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleSetTheme("system")}>
          <Monitor className="h-4 w-4" />
          System
          {theme === "system" && <span className={cn("ml-auto h-1.5 w-1.5 rounded-full bg-primary")} />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
