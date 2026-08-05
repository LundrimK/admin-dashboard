import { useEffect } from "react"

import { useAchievementStore } from "@/store/achievement-store"

interface ShortcutOptions {
  key: string
  metaKey?: boolean
  ctrlKey?: boolean
  shiftKey?: boolean
  preventDefault?: boolean
}

/**
 * Registers a global keyboard shortcut. On Mac, metaKey is Cmd; on
 * Windows/Linux we also accept ctrlKey so the same shortcut works everywhere.
 */
export function useKeyboardShortcut(
  options: ShortcutOptions,
  callback: () => void,
  deps: React.DependencyList = []
) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const keyMatches = e.key.toLowerCase() === options.key.toLowerCase()
      const requiresModifier = options.metaKey || options.ctrlKey
      const modifierMatches = requiresModifier ? e.metaKey || e.ctrlKey : true
      const shiftMatches = options.shiftKey ? e.shiftKey : true

      if (!keyMatches || !modifierMatches || !shiftMatches) return

      // Shortcuts without a modifier key (e.g. "?") should not fire while
      // the user is typing in a text field, textarea, or contenteditable.
      if (!requiresModifier) {
        const target = e.target as HTMLElement | null
        const isEditable =
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable)
        if (isEditable) return
      }

      if (options.preventDefault !== false) e.preventDefault()
      const shortcutKey = `${options.metaKey || options.ctrlKey ? "mod+" : ""}${options.shiftKey ? "shift+" : ""}${options.key}`
      useAchievementStore.getState().trackShortcutUsed(shortcutKey)
      callback()
    }

    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
