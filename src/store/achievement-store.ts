import { create } from "zustand"
import { persist } from "zustand/middleware"
import { toast } from "sonner"

import type { AchievementId } from "@/lib/achievements"
import { ACHIEVEMENTS, ACHIEVEMENT_MAP } from "@/lib/achievements"

interface AchievementState {
  unlocked: AchievementId[]
  commandPaletteOpenCount: number
  shortcutsUsed: string[]
  unlock: (id: AchievementId) => void
  trackCommandPaletteOpen: () => void
  trackShortcutUsed: (shortcut: string) => void
  totalPoints: () => number
}

export const useAchievementStore = create<AchievementState>()(
  persist(
    (set, get) => ({
      unlocked: [],
      commandPaletteOpenCount: 0,
      shortcutsUsed: [],

      unlock: (id) => {
        if (get().unlocked.includes(id)) return
        const achievement = ACHIEVEMENT_MAP[id]
        if (!achievement) return

        set({ unlocked: [...get().unlocked, id] })

        toast.success(`Achievement unlocked: ${achievement.title}`, {
          description: `${achievement.description} (+${achievement.points} pts)`,
        })

        // Check for the meta "power user" achievement (unlocked all others).
        const nonMeta = ACHIEVEMENTS.filter((a) => a.id !== "power_user")
        const allOthersUnlocked = nonMeta.every((a) => get().unlocked.includes(a.id))
        if (allOthersUnlocked && !get().unlocked.includes("power_user")) {
          setTimeout(() => get().unlock("power_user"), 600)
        }
      },

      trackCommandPaletteOpen: () => {
        const count = get().commandPaletteOpenCount + 1
        set({ commandPaletteOpenCount: count })
        if (count >= 5) get().unlock("command_master")
      },

      trackShortcutUsed: (shortcut) => {
        if (get().shortcutsUsed.includes(shortcut)) return
        const used = [...get().shortcutsUsed, shortcut]
        set({ shortcutsUsed: used })
        if (used.length >= 2) get().unlock("keyboard_ninja")
      },

      totalPoints: () => {
        return get().unlocked.reduce((sum, id) => sum + (ACHIEVEMENT_MAP[id]?.points ?? 0), 0)
      },
    }),
    { name: "dashboard-achievements" }
  )
)
