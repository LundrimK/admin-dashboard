import { useState } from "react"
import { Filter, Plus, Trash2, X } from "lucide-react"

import type { QueryCondition, QueryFieldDef, QueryGroup, QueryOperator } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { OPERATOR_LABELS, OPERATORS_BY_TYPE, emptyQueryGroup } from "@/lib/query-engine"
import { cn } from "@/lib/utils"

interface QueryBuilderProps {
  fields: QueryFieldDef[]
  value: QueryGroup
  onChange: (group: QueryGroup) => void
}

/**
 * A visual AND/OR condition builder for advanced table filtering. Works
 * against any field schema via QueryFieldDef, independent of the specific
 * table's data shape.
 */
export function QueryBuilder({ fields, value, onChange }: QueryBuilderProps) {
  const [open, setOpen] = useState(false)

  function addCondition() {
    const field = fields[0]
    const newCondition: QueryCondition = {
      id: `COND-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      field: field.key,
      operator: OPERATORS_BY_TYPE[field.type][0],
      value: "",
    }
    onChange({ ...value, conditions: [...value.conditions, newCondition] })
  }

  function updateCondition(id: string, patch: Partial<QueryCondition>) {
    onChange({
      ...value,
      conditions: value.conditions.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    })
  }

  function removeCondition(id: string) {
    onChange({ ...value, conditions: value.conditions.filter((c) => c.id !== id) })
  }

  function clearAll() {
    onChange(emptyQueryGroup())
  }

  const activeCount = value.conditions.filter((c) => c.value || c.operator === "is_empty" || c.operator === "is_not_empty").length

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn(activeCount > 0 && "border-primary text-primary")}>
          <Filter className="h-3.5 w-3.5" />
          Advanced filter
          {activeCount > 0 && (
            <Badge variant="default" className="ml-0.5 h-4 px-1.5 text-[10px]">
              {activeCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[28rem] p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Advanced filter</p>
          {value.conditions.length > 1 && (
            <RadioGroup
              value={value.logic}
              onValueChange={(v) => onChange({ ...value, logic: v as "and" | "or" })}
              className="flex flex-row gap-3"
            >
              <label className="flex items-center gap-1.5 text-xs">
                <RadioGroupItem value="and" id="qb-and" />
                Match all
              </label>
              <label className="flex items-center gap-1.5 text-xs">
                <RadioGroupItem value="or" id="qb-or" />
                Match any
              </label>
            </RadioGroup>
          )}
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto">
          {value.conditions.map((condition) => {
            const field = fields.find((f) => f.key === condition.field) ?? fields[0]
            const availableOperators = OPERATORS_BY_TYPE[field.type]
            const needsValue = condition.operator !== "is_empty" && condition.operator !== "is_not_empty"

            return (
              <div key={condition.id} className="flex items-center gap-1.5">
                <Select
                  value={condition.field}
                  onValueChange={(v) => {
                    const newField = fields.find((f) => f.key === v)!
                    updateCondition(condition.id, {
                      field: v,
                      operator: OPERATORS_BY_TYPE[newField.type][0],
                      value: "",
                    })
                  }}
                >
                  <SelectTrigger className="h-8 flex-1 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fields.map((f) => (
                      <SelectItem key={f.key} value={f.key} className="text-xs">
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={condition.operator}
                  onValueChange={(v) => updateCondition(condition.id, { operator: v as QueryOperator, value: "" })}
                >
                  <SelectTrigger className="h-8 w-36 shrink-0 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableOperators.map((op) => (
                      <SelectItem key={op} value={op} className="text-xs">
                        {OPERATOR_LABELS[op]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {needsValue &&
                  (field.type === "select" && field.options ? (
                    <Select value={condition.value} onValueChange={(v) => updateCondition(condition.id, { value: v })}>
                      <SelectTrigger className="h-8 w-28 shrink-0 text-xs">
                        <SelectValue placeholder="Value" />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value} className="text-xs">
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      value={condition.value}
                      onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                      type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
                      placeholder="Value"
                      className="h-8 w-28 shrink-0 text-xs"
                    />
                  ))}

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeCondition(condition.id)}
                  aria-label="Remove condition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            )
          })}

          {value.conditions.length === 0 && (
            <p className="py-2 text-xs text-muted-foreground">No filters applied. Add a condition below.</p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <Button variant="outline" size="sm" onClick={addCondition}>
            <Plus className="h-3.5 w-3.5" />
            Add condition
          </Button>
          {value.conditions.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAll} className="text-muted-foreground">
              <X className="h-3.5 w-3.5" />
              Clear all
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
