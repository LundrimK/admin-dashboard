import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Bookmark, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react"

import type { SavedView, SavedViewFilters } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSavedViewsStore } from "@/store"
import { cn } from "@/lib/utils"

interface SavedViewsBarProps {
  pageKey: string
  activeViewId: string | null
  onSelectView: (view: SavedView | null) => void
  currentFilters: SavedViewFilters
  /** Whether the current filter state differs from "All" (empty) so Save is worth offering. */
  hasActiveFilters: boolean
}

export function SavedViewsBar({
  pageKey,
  activeViewId,
  onSelectView,
  currentFilters,
  hasActiveFilters,
}: SavedViewsBarProps) {
  const allViews = useSavedViewsStore((s) => s.views)
  const saveView = useSavedViewsStore((s) => s.saveView)
  const deleteView = useSavedViewsStore((s) => s.deleteView)
  const renameView = useSavedViewsStore((s) => s.renameView)
  const views = useMemo(() => allViews.filter((v) => v.pageKey === pageKey), [allViews, pageKey])

  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [viewName, setViewName] = useState("")
  const [renamingView, setRenamingView] = useState<SavedView | null>(null)
  const [renameValue, setRenameValue] = useState("")

  function handleSave() {
    if (!viewName.trim()) return
    const created = saveView(pageKey, viewName.trim(), currentFilters)
    onSelectView(created)
    setSaveDialogOpen(false)
    setViewName("")
    toast.success(`View "${created.name}" saved`)
  }

  function handleDelete(view: SavedView) {
    deleteView(view.id)
    if (activeViewId === view.id) onSelectView(null)
    toast.success(`View "${view.name}" deleted`)
  }

  function openRename(view: SavedView) {
    setRenamingView(view)
    setRenameValue(view.name)
  }

  function handleRename() {
    if (!renamingView || !renameValue.trim()) return
    renameView(renamingView.id, renameValue.trim())
    setRenamingView(null)
    toast.success("View renamed")
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        onClick={() => onSelectView(null)}
        className={cn(
          "focus-ring flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
          activeViewId === null
            ? "border-primary bg-primary/10 text-primary"
            : "border-border text-muted-foreground hover:bg-surface-hover"
        )}
      >
        All
      </button>

      {views.map((view) => (
        <div key={view.id} className="group relative">
          <button
            onClick={() => onSelectView(view)}
            className={cn(
              "focus-ring flex items-center gap-1 rounded-full border py-1 pl-2.5 pr-6 text-xs font-medium transition-colors",
              activeViewId === view.id
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-surface-hover"
            )}
          >
            <Bookmark className="h-3 w-3" />
            {view.name}
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="focus-ring absolute right-1 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-opacity hover:bg-secondary group-hover:opacity-100"
                aria-label={`Options for ${view.name}`}
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => openRename(view)}>
                <Pencil className="h-3.5 w-3.5" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(view)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ))}

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" className="h-6 gap-1 px-2 text-xs" onClick={() => setSaveDialogOpen(true)}>
          <Plus className="h-3 w-3" />
          Save view
        </Button>
      )}

      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Save current filters as a view</DialogTitle>
            <DialogDescription>
              Give this combination of search, filters, and sort a name to quickly return to it later.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="view-name">View name</Label>
            <Input
              id="view-name"
              value={viewName}
              onChange={(e) => setViewName(e.target.value)}
              placeholder="e.g. My overdue invoices"
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!viewName.trim()}>
              Save view
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!renamingView} onOpenChange={(open) => !open && setRenamingView(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Rename view</DialogTitle>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="rename-view">View name</Label>
            <Input
              id="rename-view"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRename()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenamingView(null)}>
              Cancel
            </Button>
            <Button onClick={handleRename} disabled={!renameValue.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
