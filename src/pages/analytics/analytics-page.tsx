import { useMemo, useState } from "react"
import { Users, MousePointerClick, Clock, Percent } from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import { StatCard } from "@/components/common/stat-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MultiLineChart, OrdersBarChart, CategoryDonutChart } from "@/components/charts"
import { revenueData, orders, customers, products } from "@/data"
import { formatCompactNumber, formatPercent } from "@/lib/format"

const TRAFFIC_SOURCES = [
  { name: "Organic Search", value: 4820 },
  { name: "Direct", value: 3210 },
  { name: "Social Media", value: 2140 },
  { name: "Referral", value: 1580 },
  { name: "Email", value: 960 },
  { name: "Paid Ads", value: 740 },
]

export default function AnalyticsPage() {
  const [range, setRange] = useState("6m")

  const chartData = useMemo(() => {
    const months = range === "3m" ? 3 : range === "12m" ? 12 : 6
    return revenueData.slice(-months)
  }, [range])

  const ordersByStatus = useMemo(() => {
    const counts: Record<string, number> = {}
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] ?? 0) + 1
    })
    return Object.entries(counts).map(([label, value]) => ({
      label: label.charAt(0).toUpperCase() + label.slice(1),
      value,
    }))
  }, [])

  const avgOrderValue =
    orders.reduce((sum, o) => sum + o.total, 0) / Math.max(orders.length, 1)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Deep dive into traffic, conversion, and customer behavior."
        actions={
          <Tabs value={range} onValueChange={setRange}>
            <TabsList>
              <TabsTrigger value="3m">3M</TabsTrigger>
              <TabsTrigger value="6m">6M</TabsTrigger>
              <TabsTrigger value="12m">12M</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Visitors" value="24,392" change={8.2} trend="up" icon={Users} />
        <StatCard label="Avg. Order Value" value={`$${avgOrderValue.toFixed(2)}`} change={3.1} trend="up" icon={MousePointerClick} />
        <StatCard label="Avg. Session Duration" value="4m 12s" change={-1.4} trend="down" icon={Clock} />
        <StatCard label="Conversion Rate" value={formatPercent(orders.length / 24392)} change={0.6} trend="up" icon={Percent} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue vs profit trend</CardTitle>
            <CardDescription>Compare revenue, expenses, and profit over time</CardDescription>
          </CardHeader>
          <CardContent>
            <MultiLineChart
              data={chartData as unknown as Record<string, unknown>[]}
              xKey="date"
              lines={[
                { key: "revenue", label: "Revenue", color: "hsl(var(--chart-1))" },
                { key: "expenses", label: "Expenses", color: "hsl(var(--chart-3))" },
                { key: "profit", label: "Profit", color: "hsl(var(--chart-2))" },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Traffic sources</CardTitle>
            <CardDescription>Where your visitors come from</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryDonutChart data={TRAFFIC_SOURCES} />
            <div className="mt-2 space-y-1.5">
              {TRAFFIC_SOURCES.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: [
                          "hsl(var(--chart-1))",
                          "hsl(var(--chart-2))",
                          "hsl(var(--chart-3))",
                          "hsl(var(--chart-4))",
                          "hsl(var(--chart-5))",
                          "hsl(var(--muted-foreground))",
                        ][i % 6],
                      }}
                    />
                    {s.name}
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    {formatCompactNumber(s.value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Orders by status</CardTitle>
            <CardDescription>Current distribution of all orders</CardDescription>
          </CardHeader>
          <CardContent>
            <OrdersBarChart data={ordersByStatus} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer growth</CardTitle>
            <CardDescription>New customers acquired per month</CardDescription>
          </CardHeader>
          <CardContent>
            <OrdersBarChart
              data={chartData.map((d) => ({
                label: d.date,
                value: Math.round(customers.length / chartData.length + Math.random() * 8),
              }))}
              color="hsl(var(--chart-2))"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product performance summary</CardTitle>
          <CardDescription>{products.length} total products tracked</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">In stock</p>
              <p className="mt-1 font-mono text-lg font-semibold">
                {products.filter((p) => p.status === "in_stock").length}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Low stock</p>
              <p className="mt-1 font-mono text-lg font-semibold text-warning">
                {products.filter((p) => p.status === "low_stock").length}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Out of stock</p>
              <p className="mt-1 font-mono text-lg font-semibold text-destructive">
                {products.filter((p) => p.status === "out_of_stock").length}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg. rating</p>
              <p className="mt-1 font-mono text-lg font-semibold">
                {(products.reduce((s, p) => s + p.rating, 0) / products.length).toFixed(1)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
