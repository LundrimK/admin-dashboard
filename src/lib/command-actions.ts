import type { LucideIcon } from "lucide-react"
import { Sun, Moon, Monitor, Lock, LogOut, Plus, Zap } from "lucide-react"

export interface CommandAction {
  id: string
  label: string
  shortcut?: string
  icon: LucideIcon
  keywords?: string
}

/**
 * Static list of executable "quick actions" shown in the command palette
 * under their own group. Handlers are wired at the call site (see
 * command-palette.tsx) since some need store access or navigation.
 */
export const commandActions: CommandAction[] = [
  { id: "theme-light", label: "Switch to light theme", icon: Sun, keywords: "appearance color" },
  { id: "theme-dark", label: "Switch to dark theme", icon: Moon, keywords: "appearance color" },
  { id: "theme-system", label: "Use system theme", icon: Monitor, keywords: "appearance color" },
  { id: "new-order", label: "Create new order", icon: Plus, keywords: "add" },
  { id: "new-automation", label: "Create new automation", icon: Zap, keywords: "workflow rule" },
  { id: "lock-screen", label: "Lock screen", icon: Lock, keywords: "security" },
  { id: "log-out", label: "Log out", icon: LogOut, keywords: "sign out exit" },
]
