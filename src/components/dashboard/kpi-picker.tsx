import { RotateCcw, Settings2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { KPI_CATALOG } from "@/lib/kpi-catalog"
import { useKpiPreferencesStore, MAX_KPIS, MIN_KPIS } from "@/store"

export function KpiPicker() {
  const { selectedKpis, toggleKpi, resetToDefault } = useKpiPreferencesStore()

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings2 className="h-3.5 w-3.5" />
          Customize metrics
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Dashboard metrics</p>
          <Button variant="ghost" size="sm" className="h-6 gap-1 px-1.5 text-xs" onClick={resetToDefault}>
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">
          Choose {MIN_KPIS}&ndash;{MAX_KPIS} metrics to show at the top of your dashboard.
        </p>
        <div className="max-h-72 space-y-1 overflow-y-auto">
          {KPI_CATALOG.map((kpi) => {
            const Icon = kpi.icon
            const checked = selectedKpis.includes(kpi.id)
            const disableUnchecked = !checked && selectedKpis.length >= MAX_KPIS
            const disableChecked = checked && selectedKpis.length <= MIN_KPIS

            return (
              <label
                key={kpi.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-accent"
              >
                <Checkbox
                  checked={checked}
                  disabled={disableUnchecked || disableChecked}
                  onCheckedChange={() => toggleKpi(kpi.id)}
                />
                <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="text-sm">{kpi.label}</span>
              </label>
            )
          })}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          {selectedKpis.length} of {MAX_KPIS} selected
        </p>
      </PopoverContent>
    </Popover>
  )
}
