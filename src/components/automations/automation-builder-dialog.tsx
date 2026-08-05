import { useEffect, useState } from "react"
import { Plus, Trash2, Zap } from "lucide-react"

import type {
  Automation,
  AutomationAction,
  AutomationActionType,
  AutomationCondition,
  AutomationFieldPath,
  AutomationOperator,
  AutomationTriggerType,
} from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  TRIGGER_LABELS,
  FIELD_LABELS,
  FIELDS_BY_TRIGGER,
  OPERATOR_LABELS,
  ACTION_TYPE_LABELS,
} from "@/lib/automation-engine"
import { randomId } from "@/data/mock-data"

const TRIGGER_OPTIONS = Object.keys(TRIGGER_LABELS) as AutomationTriggerType[]
const OPERATOR_OPTIONS = Object.keys(OPERATOR_LABELS) as AutomationOperator[]
const ACTION_TYPE_OPTIONS = Object.keys(ACTION_TYPE_LABELS) as AutomationActionType[]

/** Which config keys each action type needs, and the label to show for each. */
const ACTION_CONFIG_FIELDS: Record<AutomationActionType, { key: string; label: string; placeholder: string }[]> = {
  send_email: [{ key: "to", label: "Send to", placeholder: "team@company.com" }],
  send_slack: [{ key: "channel", label: "Channel", placeholder: "#sales-alerts" }],
  add_tag: [{ key: "tag", label: "Tag name", placeholder: "vip" }],
  assign_to: [{ key: "assignee", label: "Assignee", placeholder: "Priya Shah" }],
  create_task: [{ key: "title", label: "Task title", placeholder: "Follow up" }],
  webhook: [{ key: "url", label: "Webhook URL", placeholder: "https://hooks.example.com/..." }],
}

interface AutomationBuilderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  automation?: Automation | null
  onSave: (automation: Automation) => void
}

function emptyAutomation(): Automation {
  return {
    id: randomId("AUTO", Math.floor(Math.random() * 100000)),
    name: "",
    description: "",
    enabled: true,
    trigger: "order_created",
    conditions: [],
    conditionLogic: "all",
    actions: [],
    createdAt: new Date().toISOString(),
    lastRunAt: null,
    runCount: 0,
  }
}

export function AutomationBuilderDialog({ open, onOpenChange, automation, onSave }: AutomationBuilderDialogProps) {
  const [draft, setDraft] = useState<Automation>(emptyAutomation())

  useEffect(() => {
    if (open) setDraft(automation ? { ...automation } : emptyAutomation())
  }, [open, automation])

  const availableFields = FIELDS_BY_TRIGGER[draft.trigger]

  function updateCondition(id: string, patch: Partial<AutomationCondition>) {
    setDraft((d) => ({
      ...d,
      conditions: d.conditions.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }))
  }

  function addCondition() {
    const field = availableFields[0]
    const newCondition: AutomationCondition = {
      id: randomId("COND", Math.floor(Math.random() * 100000)),
      field,
      operator: "greater_than",
      value: "",
    }
    setDraft((d) => ({ ...d, conditions: [...d.conditions, newCondition] }))
  }

  function removeCondition(id: string) {
    setDraft((d) => ({ ...d, conditions: d.conditions.filter((c) => c.id !== id) }))
  }

  function updateAction(id: string, patch: Partial<AutomationAction>) {
    setDraft((d) => ({
      ...d,
      actions: d.actions.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }))
  }

  function addAction() {
    const newAction: AutomationAction = {
      id: randomId("ACT", Math.floor(Math.random() * 100000)),
      type: "send_email",
      config: {},
    }
    setDraft((d) => ({ ...d, actions: [...d.actions, newAction] }))
  }

  function removeAction(id: string) {
    setDraft((d) => ({ ...d, actions: d.actions.filter((a) => a.id !== id) }))
  }

  function handleTriggerChange(trigger: AutomationTriggerType) {
    // Reset conditions when trigger changes since field options differ per trigger.
    setDraft((d) => ({ ...d, trigger, conditions: [] }))
  }

  const isValid = draft.name.trim().length > 0 && draft.actions.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{automation ? "Edit automation" : "Create automation"}</DialogTitle>
          <DialogDescription>
            Build a rule that runs automatically when something happens, if conditions match.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[65vh] space-y-6 overflow-y-auto pr-1">
          {/* Basics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="auto-name">Name</Label>
              <Input
                id="auto-name"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="e.g. Flag high-value orders"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="auto-desc">Description</Label>
              <Input
                id="auto-desc"
                value={draft.description}
                onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                placeholder="What does this automation do?"
              />
            </div>
          </div>

          {/* Trigger */}
          <div className="rounded-lg border border-border p-4">
            <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Zap className="h-4 w-4 text-primary" />
              1. Trigger
            </p>
            <div className="space-y-1.5">
              <Label>When this happens...</Label>
              <Select value={draft.trigger} onValueChange={(v) => handleTriggerChange(v as AutomationTriggerType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRIGGER_OPTIONS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {TRIGGER_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Conditions */}
          <div className="rounded-lg border border-border p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">2. Conditions (optional)</p>
              {draft.conditions.length > 1 && (
                <RadioGroup
                  value={draft.conditionLogic}
                  onValueChange={(v) => setDraft((d) => ({ ...d, conditionLogic: v as "all" | "any" }))}
                  className="flex flex-row gap-3"
                >
                  <label className="flex items-center gap-1.5 text-xs">
                    <RadioGroupItem value="all" id="logic-all" />
                    Match all
                  </label>
                  <label className="flex items-center gap-1.5 text-xs">
                    <RadioGroupItem value="any" id="logic-any" />
                    Match any
                  </label>
                </RadioGroup>
              )}
            </div>

            <div className="space-y-2">
              {draft.conditions.map((condition) => (
                <div key={condition.id} className="flex items-center gap-2">
                  <Select
                    value={condition.field}
                    onValueChange={(v) => updateCondition(condition.id, { field: v as AutomationFieldPath })}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFields.map((f) => (
                        <SelectItem key={f} value={f}>
                          {FIELD_LABELS[f]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={condition.operator}
                    onValueChange={(v) => updateCondition(condition.id, { operator: v as AutomationOperator })}
                  >
                    <SelectTrigger className="w-40 shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OPERATOR_OPTIONS.map((op) => (
                        <SelectItem key={op} value={op}>
                          {OPERATOR_LABELS[op]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={condition.value}
                    onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                    placeholder="Value"
                    className="w-28 shrink-0"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => removeCondition(condition.id)}
                    aria-label="Remove condition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
              {draft.conditions.length === 0 && (
                <p className="text-xs text-muted-foreground">No conditions — this automation runs for every matching trigger.</p>
              )}
              <Button variant="outline" size="sm" onClick={addCondition}>
                <Plus className="h-3.5 w-3.5" />
                Add condition
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="rounded-lg border border-border p-4">
            <p className="mb-3 text-sm font-semibold text-foreground">3. Actions</p>
            <div className="space-y-3">
              {draft.actions.map((action) => {
                const configFields = ACTION_CONFIG_FIELDS[action.type]
                return (
                  <div key={action.id} className="space-y-2 rounded-md border border-border bg-secondary/20 p-3">
                    <div className="flex items-center gap-2">
                      <Select
                        value={action.type}
                        onValueChange={(v) =>
                          updateAction(action.id, { type: v as AutomationActionType, config: {} })
                        }
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ACTION_TYPE_OPTIONS.map((t) => (
                            <SelectItem key={t} value={t}>
                              {ACTION_TYPE_LABELS[t]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeAction(action.id)}
                        aria-label="Remove action"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    {configFields.map((f) => (
                      <div key={f.key} className="space-y-1">
                        <Label className="text-xs font-normal text-muted-foreground">{f.label}</Label>
                        <Input
                          value={action.config[f.key] ?? ""}
                          onChange={(e) =>
                            updateAction(action.id, { config: { ...action.config, [f.key]: e.target.value } })
                          }
                          placeholder={f.placeholder}
                          className="h-8 text-sm"
                        />
                      </div>
                    ))}
                  </div>
                )
              })}
              {draft.actions.length === 0 && (
                <p className="text-xs text-muted-foreground">Add at least one action to save this automation.</p>
              )}
              <Button variant="outline" size="sm" onClick={addAction}>
                <Plus className="h-3.5 w-3.5" />
                Add action
              </Button>
            </div>
          </div>

          {draft.actions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <span className="text-xs text-muted-foreground">Preview:</span>
              <Badge variant="outline">{TRIGGER_LABELS[draft.trigger]}</Badge>
              {draft.conditions.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  with {draft.conditions.length} condition{draft.conditions.length > 1 ? "s" : ""}
                </span>
              )}
              <span className="text-xs text-muted-foreground">runs</span>
              {draft.actions.map((a) => (
                <Badge key={a.id}>{ACTION_TYPE_LABELS[a.type]}</Badge>
              ))}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!isValid} onClick={() => onSave(draft)}>
            {automation ? "Save changes" : "Create automation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
