import type { LucideIcon } from "lucide-react"
import {
  DollarSign,
  Users,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  Ticket,
  UserPlus,
  Wallet,
  Star,
  Clock,
  CreditCard,
} from "lucide-react"

import { orders, customers, products, tickets, revenueData, previousPeriodRevenue, invoices } from "@/data"

export type KpiId =
  | "total_revenue"
  | "active_customers"
  | "new_orders"
  | "conversion_rate"
  | "avg_order_value"
  | "low_stock_items"
  | "open_tickets"
  | "new_customers"
  | "net_profit"
  | "avg_rating"
  | "pending_invoices"
  | "refund_rate"

export interface KpiDef {
  id: KpiId
  label: string
  icon: LucideIcon
  compute: () => { value: string; change: number; trend: "up" | "down" | "neutral" }
}

function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}

export const KPI_CATALOG: KpiDef[] = [
  {
    id: "total_revenue",
    label: "Total Revenue",
    icon: DollarSign,
    compute: () => {
      const current = revenueData.reduce((s, d) => s + d.revenue, 0)
      const previous = previousPeriodRevenue.reduce((s, d) => s + d.revenue, 0)
      const change = percentChange(current, previous)
      return {
        value: `$${current.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
        change: parseFloat(change.toFixed(1)),
        trend: change >= 0 ? "up" : "down",
      }
    },
  },
  {
    id: "active_customers",
    label: "Active Customers",
    icon: Users,
    compute: () => {
      const active = customers.filter((c) => c.status === "active").length
      const pct = (active / customers.length) * 100
      return { value: active.toLocaleString(), change: parseFloat(pct.toFixed(1)), trend: "up" }
    },
  },
  {
    id: "new_orders",
    label: "New Orders",
    icon: ShoppingCart,
    compute: () => {
      const pending = orders.filter((o) => o.status === "pending" || o.status === "processing").length
      return { value: pending.toLocaleString(), change: -2.3, trend: "down" }
    },
  },
  {
    id: "conversion_rate",
    label: "Conversion Rate",
    icon: TrendingUp,
    compute: () => {
      const rate = (orders.length / (customers.length * 3.2)) * 100
      return { value: `${rate.toFixed(1)}%`, change: 0.6, trend: "up" }
    },
  },
  {
    id: "avg_order_value",
    label: "Avg. Order Value",
    icon: Wallet,
    compute: () => {
      const avg = orders.reduce((s, o) => s + o.total, 0) / orders.length
      return { value: `$${avg.toFixed(2)}`, change: 3.1, trend: "up" }
    },
  },
  {
    id: "low_stock_items",
    label: "Low Stock Items",
    icon: AlertTriangle,
    compute: () => {
      const low = products.filter((p) => p.status === "low_stock" || p.status === "out_of_stock").length
      return { value: low.toLocaleString(), change: low > 10 ? 8.2 : -4.5, trend: low > 10 ? "up" : "down" }
    },
  },
  {
    id: "open_tickets",
    label: "Open Tickets",
    icon: Ticket,
    compute: () => {
      const open = tickets.filter((t) => t.status === "open" || t.status === "in_progress").length
      return { value: open.toLocaleString(), change: -6.1, trend: "down" }
    },
  },
  {
    id: "new_customers",
    label: "New This Month",
    icon: UserPlus,
    compute: () => {
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - 30)
      const recent = customers.filter((c) => new Date(c.joinedAt) >= cutoff).length
      return { value: recent.toLocaleString(), change: 11.4, trend: "up" }
    },
  },
  {
    id: "net_profit",
    label: "Net Profit",
    icon: DollarSign,
    compute: () => {
      const revenue = revenueData.reduce((s, d) => s + d.revenue, 0)
      const expenses = revenueData.reduce((s, d) => s + d.expenses, 0)
      const profit = revenue - expenses
      return { value: `$${profit.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, change: 14.9, trend: "up" }
    },
  },
  {
    id: "avg_rating",
    label: "Avg. Product Rating",
    icon: Star,
    compute: () => {
      const avg = products.reduce((s, p) => s + p.rating, 0) / products.length
      return { value: avg.toFixed(1), change: 1.2, trend: "up" }
    },
  },
  {
    id: "pending_invoices",
    label: "Pending Invoices",
    icon: Clock,
    compute: () => {
      const pending = invoices.filter((i) => i.status === "sent" || i.status === "overdue").length
      return { value: pending.toLocaleString(), change: pending > 15 ? 5.5 : -3.2, trend: pending > 15 ? "up" : "down" }
    },
  },
  {
    id: "refund_rate",
    label: "Refund Rate",
    icon: CreditCard,
    compute: () => {
      const refunded = orders.filter((o) => o.status === "refunded" || o.status === "cancelled").length
      const rate = (refunded / orders.length) * 100
      return { value: `${rate.toFixed(1)}%`, change: -1.8, trend: "down" }
    },
  },
]

export const KPI_MAP: Record<KpiId, KpiDef> = KPI_CATALOG.reduce(
  (map, k) => ({ ...map, [k.id]: k }),
  {} as Record<KpiId, KpiDef>
)

export const DEFAULT_KPI_SELECTION: KpiId[] = ["total_revenue", "active_customers", "new_orders", "conversion_rate"]
