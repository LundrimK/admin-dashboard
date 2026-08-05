import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown, AlertTriangle, Sparkles, Package, Users } from "lucide-react"

import { revenueData, orders, products, customers, tickets } from "@/data"

export interface Insight {
  id: string
  icon: LucideIcon
  tone: "positive" | "warning" | "neutral"
  text: string
}

/**
 * Derives a handful of plain-English insights by actually analyzing the
 * current mock dataset — real month-over-month deltas, real stock
 * thresholds, real order-status ratios. Not canned copy.
 */
export function generateInsights(): Insight[] {
  const insights: Insight[] = []

  // Revenue trend: compare last two months
  if (revenueData.length >= 2) {
    const last = revenueData[revenueData.length - 1]
    const prev = revenueData[revenueData.length - 2]
    const change = ((last.revenue - prev.revenue) / prev.revenue) * 100
    if (Math.abs(change) > 1) {
      insights.push({
        id: "revenue-trend",
        icon: change > 0 ? TrendingUp : TrendingDown,
        tone: change > 0 ? "positive" : "warning",
        text: `Revenue ${change > 0 ? "grew" : "declined"} ${Math.abs(change).toFixed(1)}% compared to last month (${last.date} vs ${prev.date}).`,
      })
    }
  }

  // Profit margin trend
  if (revenueData.length >= 2) {
    const last = revenueData[revenueData.length - 1]
    const margin = ((last.revenue - last.expenses) / last.revenue) * 100
    if (margin < 35) {
      insights.push({
        id: "margin-warning",
        icon: AlertTriangle,
        tone: "warning",
        text: `Profit margin dropped to ${margin.toFixed(1)}% this month \u2014 below your typical 35%+ range. Expenses may be worth reviewing.`,
      })
    } else if (margin > 45) {
      insights.push({
        id: "margin-positive",
        icon: Sparkles,
        tone: "positive",
        text: `Profit margin is strong at ${margin.toFixed(1)}% this month \u2014 well above your usual range.`,
      })
    }
  }

  // Low stock products
  const lowStock = products.filter((p) => p.status === "low_stock" || p.status === "out_of_stock")
  if (lowStock.length > 0) {
    insights.push({
      id: "low-stock",
      icon: Package,
      tone: "warning",
      text: `${lowStock.length} product${lowStock.length > 1 ? "s are" : " is"} low or out of stock, including "${lowStock[0].name}". Consider reordering soon.`,
    })
  }

  // Order fulfillment ratio
  const cancelledOrRefunded = orders.filter((o) => o.status === "cancelled" || o.status === "refunded").length
  const cancelRate = (cancelledOrRefunded / orders.length) * 100
  if (cancelRate > 8) {
    insights.push({
      id: "cancel-rate",
      icon: AlertTriangle,
      tone: "warning",
      text: `${cancelRate.toFixed(1)}% of orders were cancelled or refunded \u2014 higher than the 8% benchmark. Worth investigating checkout or fulfillment issues.`,
    })
  }

  // Top customer segment
  const highValueCustomers = customers.filter((c) => c.totalSpent > 5000).length
  if (highValueCustomers > 0) {
    insights.push({
      id: "vip-customers",
      icon: Users,
      tone: "positive",
      text: `You have ${highValueCustomers} customer${highValueCustomers > 1 ? "s" : ""} who've spent over $5,000 \u2014 consider a loyalty or VIP outreach campaign.`,
    })
  }

  // Support load
  const openTickets = tickets.filter((t) => t.status === "open" || t.status === "in_progress").length
  const urgentTickets = tickets.filter((t) => t.priority === "urgent" && t.status !== "resolved" && t.status !== "closed").length
  if (urgentTickets > 0) {
    insights.push({
      id: "urgent-tickets",
      icon: AlertTriangle,
      tone: "warning",
      text: `${urgentTickets} urgent support ticket${urgentTickets > 1 ? "s need" : " needs"} attention out of ${openTickets} open tickets.`,
    })
  }

  return insights.slice(0, 5)
}
