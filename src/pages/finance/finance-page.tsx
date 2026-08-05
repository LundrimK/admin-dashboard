import { useMemo, useState } from "react"
import type { ColumnDef, SortingState } from "@tanstack/react-table"
import { ArrowDownRight, ArrowUpRight, DollarSign, TrendingDown, TrendingUp, Wallet } from "lucide-react"

import type { Transaction } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { StatCard } from "@/components/common/stat-card"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RevenueAreaChart, OrdersBarChart, ComparisonToggle } from "@/components/charts"
import { DataTable } from "@/components/tables"
import { revenueData, previousPeriodRevenue, transactions as seedTransactions } from "@/data"
import { formatCurrency, formatDate } from "@/lib/format"

export default function FinancePage() {
  const [txFilter, setTxFilter] = useState<"all" | "income" | "expense">("all")
  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }])
  const [compareEnabled, setCompareEnabled] = useState(false)

  const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0)
  const totalExpenses = revenueData.reduce((sum, d) => sum + d.expenses, 0)
  const totalProfit = totalRevenue - totalExpenses
  const profitMargin = (totalProfit / totalRevenue) * 100

  const previousTotalRevenue = previousPeriodRevenue.reduce((sum, d) => sum + d.revenue, 0)
  const revenueDeltaPercent = ((totalRevenue - previousTotalRevenue) / previousTotalRevenue) * 100

  const filteredTx = useMemo(() => {
    if (txFilter === "all") return seedTransactions
    return seedTransactions.filter((t) => t.type === txFilter)
  }, [txFilter])

  const expensesByCategory = useMemo(() => {
    const map: Record<string, number> = {}
    seedTransactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] ?? 0) + t.amount
      })
    return Object.entries(map)
      .map(([label, value]) => ({ label, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
  }, [])

  const columns: ColumnDef<Transaction>[] = useMemo(
    () => [
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-foreground">{row.original.description}</p>
            <p className="text-xs text-muted-foreground">{row.original.account}</p>
          </div>
        ),
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => <Badge variant="outline">{row.original.category}</Badge>,
      },
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.date)}</span>,
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => {
          const isIncome = row.original.type === "income"
          return (
            <span
              className={
                isIncome ? "flex items-center gap-1 font-mono font-medium text-success" : "flex items-center gap-1 font-mono font-medium text-destructive"
              }
            >
              {isIncome ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {formatCurrency(row.original.amount)}
            </span>
          )
        },
      },
    ],
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance"
        description="Monitor revenue, expenses, and profit across your business."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} trend="up" change={11.2} />
        <StatCard label="Total Expenses" value={formatCurrency(totalExpenses)} icon={TrendingDown} trend="down" change={4.8} />
        <StatCard label="Net Profit" value={formatCurrency(totalProfit)} icon={TrendingUp} trend="up" change={14.9} />
        <StatCard label="Profit Margin" value={`${profitMargin.toFixed(1)}%`} icon={Wallet} trend="neutral" change={0} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Revenue vs expenses</CardTitle>
              <CardDescription>Monthly breakdown for the current year</CardDescription>
            </div>
            <ComparisonToggle
              checked={compareEnabled}
              onCheckedChange={setCompareEnabled}
              deltaPercent={revenueDeltaPercent}
            />
          </CardHeader>
          <CardContent>
            <RevenueAreaChart
              data={revenueData}
              compareData={compareEnabled ? previousPeriodRevenue : undefined}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expenses by category</CardTitle>
            <CardDescription>Where your money is going</CardDescription>
          </CardHeader>
          <CardContent>
            <OrdersBarChart data={expensesByCategory} color="hsl(var(--chart-3))" height={260} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Transaction ledger</CardTitle>
            <CardDescription>{filteredTx.length} transactions</CardDescription>
          </div>
          <Tabs value={txFilter} onValueChange={(v) => setTxFilter(v as typeof txFilter)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="income">Income</TabsTrigger>
              <TabsTrigger value="expense">Expenses</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={filteredTx}
            sorting={sorting}
            onSortingChange={setSorting}
            getRowId={(row) => row.id}
            stickyHeader={false}
          />
        </CardContent>
      </Card>
    </div>
  )
}
