import { Line, LineChart, ResponsiveContainer } from "recharts"

interface MiniSparklineProps {
  data: number[]
  color?: string
  height?: number
}

export function MiniSparkline({ data, color = "hsl(var(--chart-1))", height = 40 }: MiniSparklineProps) {
  const chartData = data.map((value, i) => ({ i, value }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
