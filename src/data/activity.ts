import type { ActivityItem, NotificationItem } from "@/types"
import { resetSeed, randInt, pick, randomDate, randomId, randomName } from "./mock-data"

const ACTIONS: { action: string; type: ActivityItem["type"] }[] = [
  { action: "created a new order", type: "create" },
  { action: "updated product inventory", type: "update" },
  { action: "deleted a customer record", type: "delete" },
  { action: "logged in", type: "login" },
  { action: "left a comment on ticket", type: "comment" },
  { action: "processed a refund", type: "update" },
  { action: "added a new user", type: "create" },
  { action: "updated their profile", type: "update" },
  { action: "resolved a support ticket", type: "update" },
  { action: "system backup completed", type: "system" },
]

export function generateActivity(count = 40): ActivityItem[] {
  resetSeed(1515)
  return Array.from({ length: count }, (_, i) => {
    const name = randomName()
    const { action, type } = pick(ACTIONS)
    return {
      id: randomId("ACT", i + 1),
      actor: type === "system" ? "System" : name,
      actorAvatar: type === "system" ? undefined : `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      action,
      target: `#${randInt(1000, 9999)}`,
      timestamp: randomDate(14, 0),
      type,
    }
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

const NOTIF_TEMPLATES: { title: string; message: string; type: NotificationItem["type"] }[] = [
  { title: "New order received", message: "Order #48213 was just placed by a customer.", type: "success" },
  { title: "Low stock alert", message: "Wireless Headphones are running low on stock.", type: "warning" },
  { title: "Payment failed", message: "A payment attempt for invoice INV-2026-0042 failed.", type: "error" },
  { title: "New team member", message: "Sofia Chen joined the Support team.", type: "info" },
  { title: "Server maintenance", message: "Scheduled maintenance completes tonight at 11 PM.", type: "info" },
  { title: "Ticket resolved", message: "Ticket #TKT-0032 was marked as resolved.", type: "success" },
  { title: "Invoice overdue", message: "Invoice INV-2026-0018 is now 5 days overdue.", type: "warning" },
]

export function generateNotifications(count = 12): NotificationItem[] {
  resetSeed(1616)
  return Array.from({ length: count }, (_, i) => {
    const t = pick(NOTIF_TEMPLATES)
    return {
      id: randomId("NOTIF", i + 1),
      title: t.title,
      message: t.message,
      timestamp: randomDate(10, 0),
      read: randInt(0, 100) < 40,
      type: t.type,
    }
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export const activityFeed = generateActivity()
export const notifications = generateNotifications()
