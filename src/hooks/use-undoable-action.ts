import { toast } from "sonner"

import { useAchievementStore } from "@/store/achievement-store"

interface UndoableActionOptions {
  message: string
  onUndo: () => void
  duration?: number
}

/**
 * Shows a toast with an "Undo" button after a destructive action. Call the
 * returned `trigger` function immediately after performing the action —
 * the toast gives the user a window to reverse it via `onUndo`.
 *
 * Usage:
 *   const { trigger } = useUndoableAction()
 *   function handleDelete(item) {
 *     const backup = item
 *     setItems(prev => prev.filter(i => i.id !== item.id))
 *     trigger({ message: `${item.name} deleted`, onUndo: () => setItems(prev => [backup, ...prev]) })
 *   }
 */
export function useUndoableAction() {
  function trigger({ message, onUndo, duration = 6000 }: UndoableActionOptions) {
    toast(message, {
      duration,
      action: {
        label: "Undo",
        onClick: () => {
          onUndo()
          useAchievementStore.getState().unlock("first_undo")
        },
      },
    })
  }

  return { trigger }
}
