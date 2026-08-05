import type { LucideIcon } from "lucide-react"
import {
  Search, Download, Zap, Moon, Sun, Trash2, Table2, MousePointerClick, Keyboard, Sparkles, AtSign,
} from "lucide-react"

export type AchievementId =
  | "first_search"
  | "first_export"
  | "first_automation_run"
  | "theme_explorer"
  | "first_undo"
  | "table_sorter"
  | "command_master"
  | "keyboard_ninja"
  | "automation_builder"
  | "power_user"
  | "first_mention"

export interface Achievement {
  id: AchievementId
  title: string
  description: string
  icon: LucideIcon
  points: number
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_search", title: "Explorer", description: "Used the command palette to search for something", icon: Search, points: 10 },
  { id: "first_export", title: "Data Wrangler", description: "Exported a table to CSV or Excel", icon: Download, points: 10 },
  { id: "first_automation_run", title: "Automator", description: "Ran an automation for the first time", icon: Zap, points: 15 },
  { id: "theme_explorer", title: "Night Owl", description: "Switched between light and dark mode", icon: Moon, points: 5 },
  { id: "first_undo", title: "Second Chances", description: "Used undo to recover a deleted item", icon: Trash2, points: 10 },
  { id: "table_sorter", title: "Organizer", description: "Sorted a data table by clicking a column header", icon: Table2, points: 5 },
  { id: "command_master", title: "Command Master", description: "Opened the command palette 5 times", icon: MousePointerClick, points: 15 },
  { id: "keyboard_ninja", title: "Keyboard Ninja", description: "Used 2 different keyboard shortcuts (\u2318K and ?)", icon: Keyboard, points: 20 },
  { id: "automation_builder", title: "Rule Maker", description: "Created a custom automation from scratch", icon: Sparkles, points: 20 },
  { id: "first_mention", title: "Team Player", description: "Mentioned a teammate in a comment", icon: AtSign, points: 10 },
  { id: "power_user", title: "Power User", description: "Unlocked every other achievement", icon: Sun, points: 50 },
]

export const ACHIEVEMENT_MAP: Record<AchievementId, Achievement> = ACHIEVEMENTS.reduce(
  (map, a) => ({ ...map, [a.id]: a }),
  {} as Record<AchievementId, Achievement>
)
