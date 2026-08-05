import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import type { RevenueDataPoint } from "@/types"
import { formatCompactNumber, formatCurrency } from "@/lib/format"

interface RevenueAreaChartProps {
  data: RevenueDataPoint[]
  height?: number
  /** Optional previous-period data, merged in as a dashed comparison line. */
  compareData?: RevenueDataPoint[]
  compareLabel?: string
}

interface ChartRow {
  date: string
  revenue: number
  expenses: number
  compareRevenue?: number
}

export function RevenueAreaChart({
  data,
  height = 300,
  compareData,
  compareLabel = "Previous period",
}: RevenueAreaChartProps) {
  const chartData: ChartRow[] = data.map((point, i) => ({
    date: point.date,
    revenue: point.revenue,
    expenses: point.expenses,
    ...(compareData?.[i] ? { compareRevenue: compareData[i].revenue } : {}),
  }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.35} />
            <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expensesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--chart-3))" stopOpacity={0.25} />
            <stop offset="100%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="date"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatCompactNumber(v)}
          width={44}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--popover))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
            fontSize: "12px",
          }}
          labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600, marginBottom: 4 }}
          formatter={(value, name) => {
            const label =
              name === "compareRevenue" ? compareLabel : String(name).charAt(0).toUpperCase() + String(name).slice(1)
            return [formatCurrency(Number(value)), label]
          }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="hsl(var(--chart-1))"
          strokeWidth={2}
          fill="url(#revenueFill)"
        />
        <Area
          type="monotone"
          dataKey="expenses"
          stroke="hsl(var(--chart-3))"
          strokeWidth={2}
          fill="url(#expensesFill)"
        />
        {compareData && (
          <Line
            type="monotone"
            dataKey="compareRevenue"
            stroke="hsl(var(--muted-foreground))"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            dot={false}
            activeDot={{ r: 3 }}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}
