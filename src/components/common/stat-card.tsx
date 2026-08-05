import type { LucideIcon } from "lucide-react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: string | number
  change?: number
  trend?: "up" | "down" | "neutral"
  icon?: LucideIcon
  className?: string
}

export function StatCard({ label, value, change, trend, icon: Icon, className }: StatCardProps) {
  return (
    <Card className={cn("transition-shadow hover:shadow-md", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <p className="text-sm text-muted-foreground">{label}</p>
          {Icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
              <Icon className="h-4 w-4 text-primary" />
            </div>
          )}
        </div>
        <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground">
          {value}
        </p>
        {typeof change === "number" && trend && (
          <div className="mt-2 flex items-center gap-1 text-xs">
            {trend === "up" && (
              <span className="flex items-center gap-0.5 font-medium text-success">
                <ArrowUpRight className="h-3.5 w-3.5" />
                {Math.abs(change)}%
              </span>
            )}
            {trend === "down" && (
              <span className="flex items-center gap-0.5 font-medium text-destructive">
                <ArrowDownRight className="h-3.5 w-3.5" />
                {Math.abs(change)}%
              </span>
            )}
            {trend === "neutral" && (
              <span className="font-medium text-muted-foreground">{change}%</span>
            )}
            <span className="text-muted-foreground">vs last period</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
