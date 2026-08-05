import { useState } from "react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut"
import { useAuthStore } from "@/store"

const SHORTCUTS = [
  { keys: ["\u2318", "K"], description: "Open search / command palette" },
  { keys: ["?"], description: "Show keyboard shortcuts" },
  { keys: ["Esc"], description: "Close dialogs and overlays" },
]

export function KeyboardShortcutsDialog() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, isLocked } = useAuthStore()

  useKeyboardShortcut(
    { key: "?", metaKey: false, ctrlKey: false, preventDefault: false },
    () => {
      if (isAuthenticated && !isLocked) setOpen(true)
    },
    [isAuthenticated, isLocked]
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Move around the dashboard faster.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {SHORTCUTS.map((s) => (
            <div key={s.description} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{s.description}</span>
              <span className="flex items-center gap-1">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs font-medium"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
