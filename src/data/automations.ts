import type { Automation } from "@/types"
import { randomId } from "./mock-data"

export function generateAutomations(): Automation[] {
  return [
    {
      id: randomId("AUTO", 1),
      name: "Flag high-value orders",
      description: "Notify the sales team on Slack whenever a large order comes in.",
      enabled: true,
      trigger: "order_created",
      conditions: [
        { id: randomId("COND", 1), field: "order.total", operator: "greater_than", value: "500" },
      ],
      conditionLogic: "all",
      actions: [
        {
          id: randomId("ACT", 1),
          type: "send_slack",
          config: { channel: "#sales-alerts" },
        },
        {
          id: randomId("ACT", 2),
          type: "add_tag",
          config: { tag: "high-value" },
        },
      ],
      createdAt: "2026-05-12T09:00:00Z",
      lastRunAt: "2026-07-08T14:22:00Z",
      runCount: 34,
    },
    {
      id: randomId("AUTO", 2),
      name: "Low stock reorder alert",
      description: "Create a task for the inventory team when a product runs low.",
      enabled: true,
      trigger: "product_low_stock",
      conditions: [
        { id: randomId("COND", 2), field: "product.stock", operator: "less_than", value: "20" },
      ],
      conditionLogic: "all",
      actions: [
        {
          id: randomId("ACT", 3),
          type: "create_task",
          config: { title: "Reorder stock", assignee: "Inventory Team" },
        },
        {
          id: randomId("ACT", 4),
          type: "send_email",
          config: { to: "inventory@northline.example.com" },
        },
      ],
      createdAt: "2026-04-02T11:30:00Z",
      lastRunAt: "2026-07-09T02:10:00Z",
      runCount: 112,
    },
    {
      id: randomId("AUTO", 3),
      name: "VIP customer welcome",
      description: "Tag and assign a success manager to customers who spend big right away.",
      enabled: false,
      trigger: "customer_created",
      conditions: [
        { id: randomId("COND", 3), field: "customer.totalSpent", operator: "greater_than", value: "5000" },
      ],
      conditionLogic: "all",
      actions: [
        { id: randomId("ACT", 5), type: "add_tag", config: { tag: "vip" } },
        { id: randomId("ACT", 6), type: "assign_to", config: { assignee: "Priya Shah" } },
      ],
      createdAt: "2026-06-01T08:00:00Z",
      lastRunAt: null,
      runCount: 0,
    },
    {
      id: randomId("AUTO", 4),
      name: "Urgent ticket escalation",
      description: "Immediately notify support leads when an urgent ticket comes in.",
      enabled: true,
      trigger: "ticket_created",
      conditions: [
        { id: randomId("COND", 4), field: "ticket.priority", operator: "equals", value: "urgent" },
      ],
      conditionLogic: "all",
      actions: [
        { id: randomId("ACT", 7), type: "send_slack", config: { channel: "#support-escalations" } },
        { id: randomId("ACT", 8), type: "assign_to", config: { assignee: "Marcus Reed" } },
      ],
      createdAt: "2026-03-18T15:45:00Z",
      lastRunAt: "2026-07-07T19:03:00Z",
      runCount: 19,
    },
  ]
}

export const automations = generateAutomations()
