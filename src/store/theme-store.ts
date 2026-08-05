import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { AccentColorId } from "@/lib/accent-colors"
import { applyAccentColor, DEFAULT_ACCENT_COLOR } from "@/lib/accent-colors"

export type Theme = "light" | "dark" | "system"

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: "light" | "dark"
  accentColor: AccentColorId
  setAccentColor: (color: AccentColorId) => void
  _applyTheme: () => void
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "system",
      resolvedTheme: getSystemTheme(),
      accentColor: DEFAULT_ACCENT_COLOR,
      setTheme: (theme) => {
        set({ theme })
        get()._applyTheme()
      },
      setAccentColor: (color) => {
        set({ accentColor: color })
        applyAccentColor(color, get().resolvedTheme === "dark")
      },
      _applyTheme: () => {
        const { theme, accentColor } = get()
        const resolved = theme === "system" ? getSystemTheme() : theme
        set({ resolvedTheme: resolved })
        const root = document.documentElement
        root.classList.toggle("dark", resolved === "dark")
        applyAccentColor(accentColor, resolved === "dark")
      },
    }),
    {
      name: "dashboard-theme",
      onRehydrateStorage: () => (state) => {
        state?._applyTheme()
      },
    }
  )
)

if (typeof window !== "undefined") {
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      const { theme, _applyTheme } = useThemeStore.getState()
      if (theme === "system") _applyTheme()
    })
}
