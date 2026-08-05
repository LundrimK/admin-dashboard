import type { ReportBlock } from "@/types"
import { StatCard } from "@/components/common/stat-card"
import { RevenueAreaChart, CategoryDonutChart } from "@/components/charts"
import { StatusBadge } from "@/components/common/status-badge"
import { revenueData, orders, categories } from "@/data"
import { KPI_CATALOG } from "@/lib/kpi-catalog"
import { formatCurrency, formatDate } from "@/lib/format"

interface ReportBlockRendererProps {
  block: ReportBlock
}

/**
 * Renders the live content of a report block. Used both in the interactive
 * canvas and inside the DOM subtree that gets captured for PDF export, so
 * what you build is exactly what you get.
 */
export function ReportBlockRenderer({ block }: ReportBlockRendererProps) {
  switch (block.type) {
    case "heading":
      return <h2 className="text-xl font-semibold text-foreground">{block.config.text || "Heading"}</h2>

    case "text":
      return (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
          {block.config.text || ""}
        </p>
      )

    case "divider":
      return <hr className="border-border" />

    case "kpi_summary": {
      const kpis = KPI_CATALOG.slice(0, 4).map((k) => ({ ...k, ...k.compute() }))
      return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kpis.map((kpi) => (
            <StatCard key={kpi.id} label={kpi.label} value={kpi.value} change={kpi.change} trend={kpi.trend} icon={kpi.icon} />
          ))}
        </div>
      )
    }

    case "revenue_chart":
      return (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">Revenue Overview</p>
          <RevenueAreaChart data={revenueData} height={240} />
        </div>
      )

    case "category_chart": {
      const categoryData = categories
        .map((c) => ({ name: c.name, value: c.productCount }))
        .sort((a, b) => b.value - a.value)
      return (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">Products by Category</p>
          <CategoryDonutChart data={categoryData} height={220} />
        </div>
      )
    }

    case "orders_table": {
      const limit = parseInt(block.config.limit || "8", 10)
      const rows = orders.slice(0, Number.isNaN(limit) ? 8 : limit)
      return (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">Recent Orders</p>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full text-xs">
              <thead className="bg-secondary/50">
                <tr className="border-b border-border">
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Order</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Customer</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Date</th>
                  <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-2 py-1.5 text-right font-medium text-muted-foreground">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td className="px-2 py-1.5 font-mono">{o.orderNumber}</td>
                    <td className="px-2 py-1.5">{o.customerName}</td>
                    <td className="px-2 py-1.5 text-muted-foreground">{formatDate(o.createdAt)}</td>
                    <td className="px-2 py-1.5">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono">{formatCurrency(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    }

    default:
      return null
  }
}
