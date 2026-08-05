import { useState } from "react"
import { toast } from "sonner"
import {
  FileSpreadsheet,
  FileText,
  Download,
  TrendingUp,
  Users,
  Package,
  DollarSign,
} from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { OrdersBarChart } from "@/components/charts"
import { orders, invoices, revenueData, products } from "@/data"
import { formatCurrency, formatDate } from "@/lib/format"

interface ReportDef {
  id: string
  title: string
  description: string
  icon: typeof TrendingUp
  category: string
}

const REPORTS: ReportDef[] = [
  { id: "sales", title: "Sales Summary", description: "Revenue, orders, and average order value by period.", icon: TrendingUp, category: "Sales" },
  { id: "customers", title: "Customer Report", description: "New vs returning customers and lifetime value.", icon: Users, category: "Customers" },
  { id: "inventory", title: "Inventory Status", description: "Stock levels, reorder alerts, and turnover rate.", icon: Package, category: "Inventory" },
  { id: "finance", title: "Financial Statement", description: "Income, expenses, and profit margin breakdown.", icon: DollarSign, category: "Finance" },
]

export default function ReportsPage() {
  const [generating, setGenerating] = useState<string | null>(null)

  function handleExport(format: "csv" | "excel" | "print", reportTitle: string) {
    if (format === "print") {
      window.print()
      return
    }
    toast.success(`${reportTitle} exported as ${format.toUpperCase()}`)
  }

  function handleGenerate(id: string, title: string) {
    setGenerating(id)
    setTimeout(() => {
      setGenerating(null)
      toast.success(`${title} generated successfully`)
    }, 1200)
  }

  const monthlyOrderCounts = revenueData.map((d) => ({
    label: d.date,
    value: Math.round(orders.length / revenueData.length + Math.random() * 10),
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Generate and export detailed business reports."
        actions={
          <Button variant="outline" size="sm" onClick={() => handleExport("print", "Reports overview")}>
            <FileText className="h-4 w-4" />
            Print overview
          </Button>
        }
      />

      {/* Report cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {REPORTS.map((report) => {
          const Icon = report.icon
          const isGenerating = generating === report.id
          return (
            <Card key={report.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <Badge variant="outline">{report.category}</Badge>
                </div>
                <CardTitle className="mt-2">{report.title}</CardTitle>
                <CardDescription>{report.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto flex gap-2 pt-0">
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={isGenerating}
                  onClick={() => handleGenerate(report.id, report.title)}
                >
                  {isGenerating ? "Generating..." : "Generate"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExport("csv", report.title)}
                  aria-label="Export CSV"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly order volume</CardTitle>
          <CardDescription>Total orders placed per month</CardDescription>
        </CardHeader>
        <CardContent>
          <OrdersBarChart data={monthlyOrderCounts} />
        </CardContent>
      </Card>

      {/* Recent generated reports table */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Recent invoices</CardTitle>
            <CardDescription>Quick view — full invoice management is in the Invoices section</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExport("csv", "Invoices")}>
              <FileSpreadsheet className="h-4 w-4" />
              CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport("excel", "Invoices")}>
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="pb-2 font-medium">Invoice</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Issue date</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoices.slice(0, 8).map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-2.5 font-mono text-xs text-muted-foreground">{inv.invoiceNumber}</td>
                    <td className="py-2.5 font-medium text-foreground">{inv.customerName}</td>
                    <td className="py-2.5 text-muted-foreground">{formatDate(inv.issueDate)}</td>
                    <td className="py-2.5">
                      <Badge variant="outline" className="capitalize">{inv.status}</Badge>
                    </td>
                    <td className="py-2.5 text-right font-mono font-medium">{formatCurrency(inv.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Showing {products.length} products, {orders.length} orders, and {invoices.length} invoices in the current dataset.
      </p>
    </div>
  )
}
