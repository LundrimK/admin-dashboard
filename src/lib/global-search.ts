import type { LucideIcon } from "lucide-react"
import {
  Users, UserCog, Package, ShoppingCart, Ticket, FileText,
} from "lucide-react"

import { users, customers, products, orders, tickets, invoices } from "@/data"

export interface SearchResult {
  id: string
  title: string
  subtitle: string
  href: string
  category: string
  icon: LucideIcon
}

/**
 * Searches across the app's real mock data (not just page names) and
 * returns a flat, ranked list of matching records with deep links.
 * Runs entirely client-side over data already in memory.
 */
export function searchAllData(query: string, limit = 6): SearchResult[] {
  const q = query.trim().toLowerCase()
  if (!q) return []

  const results: SearchResult[] = []

  for (const u of users) {
    if (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) {
      results.push({
        id: u.id,
        title: u.name,
        subtitle: `${u.email} \u2014 User`,
        href: "/users",
        category: "Users",
        icon: Users,
      })
    }
  }

  for (const c of customers) {
    if (c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || (c.company ?? "").toLowerCase().includes(q)) {
      results.push({
        id: c.id,
        title: c.name,
        subtitle: `${c.company ?? c.email} \u2014 Customer`,
        href: "/customers",
        category: "Customers",
        icon: UserCog,
      })
    }
  }

  for (const p of products) {
    if (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) {
      results.push({
        id: p.id,
        title: p.name,
        subtitle: `${p.sku} \u2014 Product`,
        href: "/products",
        category: "Products",
        icon: Package,
      })
    }
  }

  for (const o of orders) {
    if (o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)) {
      results.push({
        id: o.id,
        title: o.orderNumber,
        subtitle: `${o.customerName} \u2014 Order`,
        href: "/orders",
        category: "Orders",
        icon: ShoppingCart,
      })
    }
  }

  for (const t of tickets) {
    if (t.subject.toLowerCase().includes(q) || t.customerName.toLowerCase().includes(q)) {
      results.push({
        id: t.id,
        title: t.subject,
        subtitle: `${t.customerName} \u2014 Ticket`,
        href: "/tickets",
        category: "Tickets",
        icon: Ticket,
      })
    }
  }

  for (const inv of invoices) {
    if (inv.invoiceNumber.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q)) {
      results.push({
        id: inv.id,
        title: inv.invoiceNumber,
        subtitle: `${inv.customerName} \u2014 Invoice`,
        href: "/invoices",
        category: "Invoices",
        icon: FileText,
      })
    }
  }

  return results.slice(0, limit)
}
