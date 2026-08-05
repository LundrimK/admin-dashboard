import { toast } from "sonner"
import { FlaskConical, RotateCcw } from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { FEATURE_FLAG_CATALOG } from "@/lib/feature-flags-catalog"
import { useFeatureFlagsStore } from "@/store"
import { cn } from "@/lib/utils"

export default function FeatureFlagsPage() {
  const { flags, toggleFlag, resetToDefaults } = useFeatureFlagsStore()

  function handleToggle(id: (typeof FEATURE_FLAG_CATALOG)[number]["id"], label: string) {
    toggleFlag(id)
    const nowEnabled = !flags[id]
    toast.success(`${label} ${nowEnabled ? "enabled" : "disabled"}`)
  }

  function handleReset() {
    resetToDefaults()
    toast.success("Feature flags reset to defaults")
  }

  const enabledCount = Object.values(flags).filter(Boolean).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feature Flags"
        description="Toggle experimental features on or off. Changes take effect immediately across the app."
        actions={
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to defaults
          </Button>
        }
      />

      <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
        <FlaskConical className="h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm text-foreground">
          <span className="font-medium">{enabledCount}</span> of {FEATURE_FLAG_CATALOG.length} flags enabled.
          These preferences are saved to this browser only.
        </p>
      </div>

      <div className="space-y-3">
        {FEATURE_FLAG_CATALOG.map((flag) => {
          const Icon = flag.icon
          const enabled = flags[flag.id]
          return (
            <Card key={flag.id} className={cn("transition-colors", enabled && "border-primary/30")}>
              <CardContent className="flex items-start justify-between gap-4 p-4">
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
                      enabled ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                      {flag.label}
                      {flag.experimental && (
                        <Badge variant="warning" className="text-[10px]">
                          Experimental
                        </Badge>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{flag.description}</p>
                  </div>
                </div>
                <Switch
                  checked={enabled}
                  onCheckedChange={() => handleToggle(flag.id, flag.label)}
                  aria-label={`Toggle ${flag.label}`}
                  className="shrink-0"
                />
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
