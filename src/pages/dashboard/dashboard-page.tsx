import { useMemo, useState } from "react"

import { PageHeader } from "@/components/common/page-header"
import { StatCard } from "@/components/common/stat-card"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RevenueAreaChart, CategoryDonutChart, ComparisonToggle } from "@/components/charts"
import {
  ActivityFeed,
  TopProducts,
  RecentOrdersList,
  InsightsPanel,
  DraggableWidget,
  DashboardCustomizeBar,
  KpiPicker,
} from "@/components/dashboard"
import { revenueData, previousPeriodRevenue, activityFeed, products, orders, categories } from "@/data"
import { useDashboardLayoutStore, useKpiPreferencesStore } from "@/store"
import { KPI_MAP } from "@/lib/kpi-catalog"
import type { DashboardWidgetId } from "@/types"

export default function DashboardPage() {
  const { layout } = useDashboardLayoutStore()
  const { selectedKpis } = useKpiPreferencesStore()
  const [compareEnabled, setCompareEnabled] = useState(false)

  const computedKpis = useMemo(
    () =>
      selectedKpis.map((id) => {
        const def = KPI_MAP[id]
        return { id, label: def.label, icon: def.icon, ...def.compute() }
      }),
    [selectedKpis]
  )

  const categoryData = categories
    .map((c) => ({ name: c.name, value: c.productCount }))
    .sort((a, b) => b.value - a.value)

  const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0)
  const previousTotalRevenue = previousPeriodRevenue.reduce((sum, d) => sum + d.revenue, 0)
  const revenueDeltaPercent = ((totalRevenue - previousTotalRevenue) / previousTotalRevenue) * 100

  const widgetRenderers: Record<DashboardWidgetId, React.ReactNode> = {
    insights: <InsightsPanel />,
    "revenue-chart": (
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Revenue overview</CardTitle>
            <CardDescription>Monthly revenue vs expenses</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 text-xs sm:flex">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "hsl(var(--chart-1))" }} />
                Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "hsl(var(--chart-3))" }} />
                Expenses
              </span>
            </div>
            <ComparisonToggle
              checked={compareEnabled}
              onCheckedChange={setCompareEnabled}
              deltaPercent={revenueDeltaPercent}
              id="dashboard-compare-toggle"
            />
          </div>
        </CardHeader>
        <CardContent>
          <RevenueAreaChart
            data={revenueData}
            compareData={compareEnabled ? previousPeriodRevenue : undefined}
          />
        </CardContent>
      </Card>
    ),
    "category-chart": (
      <Card>
        <CardHeader>
          <CardTitle>Products by category</CardTitle>
          <CardDescription>Catalog distribution</CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryDonutChart data={categoryData} />
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-6">
            {categoryData.slice(0, 6).map((c, i) => (
              <div key={c.name} className="flex items-center gap-1.5 text-xs">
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
                <span className="truncate text-muted-foreground">{c.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    ),
    "recent-orders": (
      <Card>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>Latest transactions across your store</CardDescription>
        </CardHeader>
        <CardContent>
          <RecentOrdersList orders={orders} />
        </CardContent>
      </Card>
    ),
    "activity-feed": (
      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Team and system events</CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityFeed items={activityFeed} />
        </CardContent>
      </Card>
    ),
    "top-products": (
      <Card>
        <CardHeader>
          <CardTitle>Top selling products</CardTitle>
          <CardDescription>Best performers this period</CardDescription>
        </CardHeader>
        <CardContent>
          <TopProducts products={products} maxItems={5} />
        </CardContent>
      </Card>
    ),
  }

  const visibleWidgets = layout.filter((w) => w.visible)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Welcome back — here's what's happening with your business today."
        actions={
          <>
            <Button variant="outline" size="sm">
              Export
            </Button>
            <Button size="sm">Create report</Button>
          </>
        }
      />

      {/* KPI cards - user-customizable via KpiPicker, computed live from mock data */}
      <div className="flex items-center justify-end">
        <KpiPicker />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {computedKpis.map((kpi) => (
          <StatCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            change={kpi.change}
            trend={kpi.trend}
            icon={kpi.icon}
          />
        ))}
      </div>

      <DashboardCustomizeBar />

      <div className="space-y-6">
        {visibleWidgets.map((widget) => (
          <DraggableWidget key={widget.id} id={widget.id}>
            {widgetRenderers[widget.id]}
          </DraggableWidget>
        ))}
      </div>
    </div>
  )
}
