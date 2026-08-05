import type {
  Automation,
  AutomationCondition,
  AutomationFieldPath,
  AutomationRunLogEntry,
} from "@/types"
import { orders, customers, products, tickets } from "@/data"
import { randomId } from "@/data/mock-data"

/** A flattened, field-addressable view of a record this engine can evaluate against. */
interface EvaluationRecord {
  id: string
  label: string
  fields: Partial<Record<AutomationFieldPath, number | string>>
}

/** Builds the pool of evaluable records for a given trigger type from mock data. */
function getRecordsForTrigger(trigger: Automation["trigger"]): EvaluationRecord[] {
  switch (trigger) {
    case "order_created":
    case "order_status_changed":
    case "payment_failed":
      return orders.map((o) => ({
        id: o.id,
        label: `${o.orderNumber} \u2014 ${o.customerName}`,
        fields: {
          "order.total": o.total,
          "order.status": o.status,
          "order.itemCount": o.items.reduce((sum, i) => sum + i.quantity, 0),
        },
      }))
    case "customer_created":
      return customers.map((c) => ({
        id: c.id,
        label: c.name,
        fields: {
          "customer.totalSpent": c.totalSpent,
          "customer.totalOrders": c.totalOrders,
        },
      }))
    case "product_low_stock":
      return products.map((p) => ({
        id: p.id,
        label: p.name,
        fields: {
          "product.stock": p.stock,
        },
      }))
    case "ticket_created":
      return tickets.map((t) => ({
        id: t.id,
        label: t.subject,
        fields: {
          "ticket.priority": t.priority,
        },
      }))
    default:
      return []
  }
}

function evaluateCondition(record: EvaluationRecord, condition: AutomationCondition): boolean {
  const fieldValue = record.fields[condition.field]
  if (fieldValue === undefined) return false

  const isNumericField = typeof fieldValue === "number"

  if (isNumericField) {
    const target = parseFloat(condition.value)
    if (Number.isNaN(target)) return false
    const numValue = fieldValue as number
    switch (condition.operator) {
      case "equals":
        return numValue === target
      case "not_equals":
        return numValue !== target
      case "greater_than":
        return numValue > target
      case "less_than":
        return numValue < target
      case "contains":
        return String(numValue).includes(condition.value)
      default:
        return false
    }
  }

  const strValue = String(fieldValue).toLowerCase()
  const target = condition.value.toLowerCase()
  switch (condition.operator) {
    case "equals":
      return strValue === target
    case "not_equals":
      return strValue !== target
    case "contains":
      return strValue.includes(target)
    case "greater_than":
      return strValue > target
    case "less_than":
      return strValue < target
    default:
      return false
  }
}

function recordMatches(record: EvaluationRecord, automation: Automation): boolean {
  if (automation.conditions.length === 0) return true
  const results = automation.conditions.map((c) => evaluateCondition(record, c))
  return automation.conditionLogic === "all" ? results.every(Boolean) : results.some(Boolean)
}

function describeAction(action: Automation["actions"][number]): string {
  switch (action.type) {
    case "send_email":
      return `Sent email to ${action.config.to || "team"}`
    case "send_slack":
      return `Posted Slack message to ${action.config.channel || "#general"}`
    case "add_tag":
      return `Added tag "${action.config.tag || "flagged"}"`
    case "assign_to":
      return `Assigned to ${action.config.assignee || "unassigned"}`
    case "create_task":
      return `Created task: ${action.config.title || "Follow up"}`
    case "webhook":
      return `Called webhook ${action.config.url || "(no URL set)"}`
    default:
      return "Executed action"
  }
}

/**
 * Simulates running an automation against the current mock dataset.
 * Returns one log entry per matching record, capped at `limit`, plus the
 * total number of records evaluated and how many matched.
 */
export function simulateAutomation(
  automation: Automation,
  limit = 25
): { logEntries: AutomationRunLogEntry[]; evaluatedCount: number; matchedCount: number } {
  const records = getRecordsForTrigger(automation.trigger)
  const matched = records.filter((r) => recordMatches(r, automation))

  const logEntries: AutomationRunLogEntry[] = matched.slice(0, limit).map((record) => ({
    id: randomId("RUN", Math.floor(Math.random() * 100000)),
    automationId: automation.id,
    automationName: automation.name,
    timestamp: new Date().toISOString(),
    matchedRecordId: record.id,
    matchedRecordLabel: record.label,
    conditionsMet: true,
    actionsExecuted: automation.actions.map(describeAction),
  }))

  return { logEntries, evaluatedCount: records.length, matchedCount: matched.length }
}

export const TRIGGER_LABELS: Record<Automation["trigger"], string> = {
  order_created: "Order is created",
  order_status_changed: "Order status changes",
  payment_failed: "Payment fails",
  customer_created: "New customer signs up",
  product_low_stock: "Product stock is low",
  ticket_created: "Support ticket is created",
}

export const FIELD_LABELS: Record<AutomationFieldPath, string> = {
  "order.total": "Order total ($)",
  "order.status": "Order status",
  "order.itemCount": "Order item count",
  "customer.totalSpent": "Customer total spent ($)",
  "customer.totalOrders": "Customer total orders",
  "product.stock": "Product stock quantity",
  "ticket.priority": "Ticket priority",
}

export const FIELDS_BY_TRIGGER: Record<Automation["trigger"], AutomationFieldPath[]> = {
  order_created: ["order.total", "order.status", "order.itemCount"],
  order_status_changed: ["order.status", "order.total"],
  payment_failed: ["order.total", "order.status"],
  customer_created: ["customer.totalSpent", "customer.totalOrders"],
  product_low_stock: ["product.stock"],
  ticket_created: ["ticket.priority"],
}

export const OPERATOR_LABELS: Record<AutomationCondition["operator"], string> = {
  equals: "is equal to",
  not_equals: "is not equal to",
  greater_than: "is greater than",
  less_than: "is less than",
  contains: "contains",
}

export const ACTION_TYPE_LABELS: Record<Automation["actions"][number]["type"], string> = {
  send_email: "Send email",
  send_slack: "Send Slack message",
  add_tag: "Add tag",
  assign_to: "Assign to teammate",
  create_task: "Create task",
  webhook: "Call webhook",
}
