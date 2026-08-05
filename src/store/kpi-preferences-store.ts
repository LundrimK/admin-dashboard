import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { KpiId } from "@/lib/kpi-catalog"
import { DEFAULT_KPI_SELECTION } from "@/lib/kpi-catalog"

const MAX_KPIS = 8
const MIN_KPIS = 2

interface KpiPreferencesState {
  selectedKpis: KpiId[]
  setSelectedKpis: (ids: KpiId[]) => void
  toggleKpi: (id: KpiId) => void
  resetToDefault: () => void
}

export const useKpiPreferencesStore = create<KpiPreferencesState>()(
  persist(
    (set, get) => ({
      selectedKpis: DEFAULT_KPI_SELECTION,

      setSelectedKpis: (ids) => set({ selectedKpis: ids.slice(0, MAX_KPIS) }),

      toggleKpi: (id) => {
        const current = get().selectedKpis
        if (current.includes(id)) {
          if (current.length <= MIN_KPIS) return
          set({ selectedKpis: current.filter((k) => k !== id) })
        } else {
          if (current.length >= MAX_KPIS) return
          set({ selectedKpis: [...current, id] })
        }
      },

      resetToDefault: () => set({ selectedKpis: DEFAULT_KPI_SELECTION }),
    }),
    { name: "dashboard-kpi-preferences" }
  )
)

export { MAX_KPIS, MIN_KPIS }
