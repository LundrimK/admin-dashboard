import { useRef, useState } from "react"
import { toast } from "sonner"
import {
  Download,
  FileText,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"

import type { ReportBlock, ReportBlockType } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ReportBlockPalette,
  ReportCanvasBlock,
  ReportBlockInspector,
  BLOCK_MAP,
} from "@/components/reports"
import { useReportBuilderStore } from "@/store"
import { exportElementToPdf } from "@/utils/pdf-export"
import { formatRelativeTime } from "@/lib/format"

export default function ReportBuilderPage() {
  const {
    reports,
    activeReportId,
    createReport,
    deleteReport,
    renameReport,
    setActiveReport,
    addBlock,
    updateBlock,
    removeBlock,
    reorderBlock,
  } = useReportBuilderStore()

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [newReportName, setNewReportName] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)

  const activeReport = reports.find((r) => r.id === activeReportId) ?? null
  const selectedBlock = activeReport?.blocks.find((b) => b.id === selectedBlockId) ?? null

  function handleCreateReport() {
    const name = newReportName.trim() || "Untitled report"
    createReport(name)
    setCreateOpen(false)
    setNewReportName("")
    toast.success(`"${name}" created`)
  }

  function handleAddBlock(type: ReportBlockType) {
    if (!activeReport) return
    const def = BLOCK_MAP[type]
    const block: ReportBlock = {
      id: `BLOCK-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      type,
      config: { ...def.defaultConfig },
    }
    addBlock(activeReport.id, block)
    setSelectedBlockId(block.id)
  }

  function handleDelete() {
    if (!deleteTarget) return
    deleteReport(deleteTarget)
    toast.success("Report deleted")
    setDeleteTarget(null)
  }

  async function handleExportPdf() {
    if (!activeReport || !canvasRef.current) return
    if (activeReport.blocks.length === 0) {
      toast.error("Add at least one block before exporting")
      return
    }
    setIsExporting(true)
    try {
      await exportElementToPdf(canvasRef.current, activeReport.name)
      toast.success("PDF exported successfully")
    } catch {
      toast.error("Couldn't export this report. Please try again.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Report Builder"
        description="Drag chart and table blocks onto a canvas to build a shareable PDF report."
        actions={
          <div className="flex items-center gap-2">
            {reports.length > 0 && (
              <Select value={activeReportId ?? ""} onValueChange={setActiveReport}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select a report" />
                </SelectTrigger>
                <SelectContent>
                  {reports.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New report
            </Button>
          </div>
        }
      />

      {!activeReport ? (
        <EmptyState
          icon={FileText}
          title="No report open"
          description="Create a new report to start building with drag-and-drop blocks."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New report
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-4 py-2.5">
            <div>
              <p className="text-sm font-medium text-foreground">{activeReport.name}</p>
              <p className="text-xs text-muted-foreground">
                {activeReport.blocks.length} block{activeReport.blocks.length === 1 ? "" : "s"} &middot; updated{" "}
                {formatRelativeTime(activeReport.updatedAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleExportPdf} disabled={isExporting}>
                {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                Export PDF
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Report actions">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => {
                      const name = window.prompt("Rename report", activeReport.name)
                      if (name && name.trim()) renameReport(activeReport.id, name.trim())
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeleteTarget(activeReport.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[16rem_1fr_16rem]">
            <ReportBlockPalette onAddBlock={handleAddBlock} />

            <div
              ref={canvasRef}
              className="min-h-[24rem] space-y-4 rounded-lg border border-dashed border-border bg-background p-6"
            >
              {activeReport.blocks.length === 0 ? (
                <EmptyState
                  title="Empty canvas"
                  description="Add a block from the left panel to start building your report."
                  className="border-0 py-16"
                  easterEgg
                  seedKey={activeReport.id}
                />
              ) : (
                activeReport.blocks.map((block) => (
                  <ReportCanvasBlock
                    key={block.id}
                    block={block}
                    isSelected={selectedBlockId === block.id}
                    onSelect={() => setSelectedBlockId(block.id)}
                    onRemove={() => {
                      removeBlock(activeReport.id, block.id)
                      if (selectedBlockId === block.id) setSelectedBlockId(null)
                    }}
                    onReorder={(fromId, toId) => reorderBlock(activeReport.id, fromId, toId)}
                  />
                ))
              )}
            </div>

            <ReportBlockInspector
              block={selectedBlock}
              onUpdate={(config) => selectedBlock && updateBlock(activeReport.id, selectedBlock.id, config)}
            />
          </div>
        </>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>New report</DialogTitle>
            <DialogDescription>Give your report a name to get started.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="report-name">Report name</Label>
            <Input
              id="report-name"
              value={newReportName}
              onChange={(e) => setNewReportName(e.target.value)}
              placeholder="e.g. Q3 Business Review"
              onKeyDown={(e) => e.key === "Enter" && handleCreateReport()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateReport}>Create report</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete report"
        description="Are you sure you want to delete this report? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  )
}
