import { useState } from "react"
import { Sparkles, RefreshCw } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { generateInsights } from "@/lib/insights-engine"
import { cn } from "@/lib/utils"

const TONE_STYLES = {
  positive: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  neutral: "bg-primary/10 text-primary",
}

export function InsightsPanel() {
  const [insights, setInsights] = useState(() => generateInsights())
  const [refreshing, setRefreshing] = useState(false)

  function refresh() {
    setRefreshing(true)
    setTimeout(() => {
      setInsights(generateInsights())
      setRefreshing(false)
    }, 500)
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary" />
            Insights
          </CardTitle>
          <CardDescription>Auto-generated observations from your current data</CardDescription>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={refresh} aria-label="Refresh insights">
          <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
        </Button>
      </CardHeader>
      <CardContent>
        {insights.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notable insights right now \u2014 everything looks steady.</p>
        ) : (
          <ul className="space-y-3">
            {insights.map((insight) => {
              const Icon = insight.icon
              return (
                <li key={insight.id} className="flex items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                      TONE_STYLES[insight.tone]
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-sm leading-relaxed text-foreground">{insight.text}</p>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
