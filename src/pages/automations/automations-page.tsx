import { useState } from "react"
import { toast } from "sonner"
import { Plus, Workflow, Zap, CheckCircle2, History } from "lucide-react"

import type { Automation } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { StatCard } from "@/components/common/stat-card"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  AutomationCard,
  AutomationBuilderDialog,
  RunLogPanel,
} from "@/components/automations"
import { useAutomationStore, useAchievementStore } from "@/store"
import { usePermission } from "@/hooks/use-permission"

export default function AutomationsPage() {
  const { automations, runLog, addAutomation, updateAutomation, deleteAutomation, toggleAutomation, runAutomation } =
    useAutomationStore()
  const unlock = useAchievementStore((s) => s.unlock)
  const canManageAutomations = usePermission("settings.manage")

  const [builderOpen, setBuilderOpen] = useState(false)
  const [editingAutomation, setEditingAutomation] = useState<Automation | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Automation | null>(null)
  const [runningId, setRunningId] = useState<string | null>(null)

  function openCreate() {
    setEditingAutomation(null)
    setBuilderOpen(true)
  }

  function openEdit(automation: Automation) {
    setEditingAutomation(automation)
    setBuilderOpen(true)
  }

  function handleSave(automation: Automation) {
    if (editingAutomation) {
      updateAutomation(automation.id, automation)
      toast.success("Automation updated")
    } else {
      addAutomation(automation)
      toast.success("Automation created")
      unlock("automation_builder")
    }
    setBuilderOpen(false)
  }

  function handleDelete() {
    if (!deleteTarget) return
    deleteAutomation(deleteTarget.id)
    toast.success(`"${deleteTarget.name}" was deleted`)
    setDeleteTarget(null)
  }

  function handleRun(automation: Automation) {
    setRunningId(automation.id)
    setTimeout(() => {
      const { matchedCount, evaluatedCount } = runAutomation(automation.id)
      setRunningId(null)
      unlock("first_automation_run")
      if (matchedCount === 0) {
        toast.info(`No matches — evaluated ${evaluatedCount} record(s), none met the conditions.`)
      } else {
        toast.success(`Matched ${matchedCount} of ${evaluatedCount} record(s) and executed actions.`)
      }
    }, 700)
  }

  const activeCount = automations.filter((a) => a.enabled).length
  const totalRuns = automations.reduce((sum, a) => sum + a.runCount, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automations"
        description="Build if-this-then-that rules that react to real events in your data — no backend required."
        actions={
          canManageAutomations && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Create automation
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Active Automations" value={`${activeCount} / ${automations.length}`} icon={Zap} />
        <StatCard label="Total Runs" value={totalRuns} icon={CheckCircle2} />
        <StatCard label="Simulated Events Logged" value={runLog.length} icon={History} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {automations.length === 0 ? (
            <EmptyState
              icon={Workflow}
              title="No automations yet"
              description="Create your first automation to start reacting to events automatically."
              action={
                canManageAutomations ? (
                  <Button size="sm" onClick={openCreate}>
                    <Plus className="h-4 w-4" />
                    Create automation
                  </Button>
                ) : undefined
              }
            />
          ) : (
            automations.map((automation) => (
              <AutomationCard
                key={automation.id}
                automation={automation}
                onToggle={() => toggleAutomation(automation.id)}
                onEdit={() => openEdit(automation)}
                onDelete={() => setDeleteTarget(automation)}
                onRun={() => handleRun(automation)}
                isRunning={runningId === automation.id}
              />
            ))
          )}
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5 text-sm">
              <History className="h-4 w-4" />
              Run log
            </CardTitle>
            <CardDescription>
              Live simulation results — each run evaluates real records from your current dataset.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RunLogPanel entries={runLog} />
          </CardContent>
        </Card>
      </div>

      <AutomationBuilderDialog
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        automation={editingAutomation}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete automation"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  )
}
