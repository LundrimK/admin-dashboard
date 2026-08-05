import type { LucideIcon } from "lucide-react"
import {
  ShoppingCart,
  FileText,
  Ticket as TicketIcon,
  MessageSquare,
  Pencil,
  UserPlus,
} from "lucide-react"

import type { Customer } from "@/types"
import { orders, invoices, tickets } from "@/data"
import { useCommentStore } from "@/store/comment-store"
import { useActivityCursorStore } from "@/store/activity-cursor-store"
import { formatCurrency } from "@/lib/format"

export type TimelineEventType = "order" | "invoice" | "ticket" | "comment" | "touch" | "joined"

export interface TimelineEvent {
  id: string
  type: TimelineEventType
  icon: LucideIcon
  title: string
  description?: string
  timestamp: string
  href?: string
}

const TYPE_ICONS: Record<TimelineEventType, LucideIcon> = {
  order: ShoppingCart,
  invoice: FileText,
  ticket: TicketIcon,
  comment: MessageSquare,
  touch: Pencil,
  joined: UserPlus,
}

/**
 * Builds a single chronological timeline for one customer by merging
 * several independent data sources: orders and invoices (joined reliably
 * by customerId), tickets (joined by customerName — the mock ticket
 * schema doesn't carry a customerId, so this is a best-effort match on
 * name uniqueness within the seeded dataset), comments left on this
 * customer's record, and real in-session activity-cursor touches.
 */
export function buildCustomerTimeline(customer: Customer): TimelineEvent[] {
  const events: TimelineEvent[] = []

  events.push({
    id: `joined-${customer.id}`,
    type: "joined",
    icon: TYPE_ICONS.joined,
    title: "Became a customer",
    timestamp: customer.joinedAt,
  })

  orders
    .filter((o) => o.customerId === customer.id)
    .forEach((o) => {
      events.push({
        id: o.id,
        type: "order",
        icon: TYPE_ICONS.order,
        title: `Placed order ${o.orderNumber}`,
        description: `${formatCurrency(o.total)} \u00b7 ${o.status}`,
        timestamp: o.createdAt,
        href: "/orders",
      })
    })

  invoices
    .filter((i) => i.customerId === customer.id)
    .forEach((i) => {
      events.push({
        id: i.id,
        type: "invoice",
        icon: TYPE_ICONS.invoice,
        title: `Invoice ${i.invoiceNumber} issued`,
        description: `${formatCurrency(i.total)} \u00b7 ${i.status}`,
        timestamp: i.issueDate,
        href: "/invoices",
      })
    })

  tickets
    .filter((t) => t.customerName === customer.name)
    .forEach((t) => {
      events.push({
        id: t.id,
        type: "ticket",
        icon: TYPE_ICONS.ticket,
        title: `Opened ticket: ${t.subject}`,
        description: `${t.priority} priority \u00b7 ${t.status.replace("_", " ")}`,
        timestamp: t.createdAt,
        href: "/tickets",
      })
    })

  const comments = useCommentStore
    .getState()
    .comments.filter((c) => c.resourceType === "customer" && c.resourceId === customer.id)
  comments.forEach((c) => {
    events.push({
      id: c.id,
      type: "comment",
      icon: TYPE_ICONS.comment,
      title: `${c.authorName} left a comment`,
      description: c.body,
      timestamp: c.createdAt,
    })
  })

  const touches = useActivityCursorStore
    .getState()
    .touches.filter((t) => t.resourceType === "customer" && t.resourceId === customer.id)
  touches.forEach((t) => {
    events.push({
      id: t.id,
      type: "touch",
      icon: TYPE_ICONS.touch,
      title: `${t.actorName} ${t.action}`,
      timestamp: t.timestamp,
    })
  })

  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}
