import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { DashboardWidgetConfig, DashboardWidgetId } from "@/types"

const DEFAULT_LAYOUT: DashboardWidgetConfig[] = [
  { id: "insights", visible: true },
  { id: "revenue-chart", visible: true },
  { id: "category-chart", visible: true },
  { id: "recent-orders", visible: true },
  { id: "activity-feed", visible: true },
  { id: "top-products", visible: true },
]

interface DashboardLayoutState {
  layout: DashboardWidgetConfig[]
  isCustomizing: boolean
  setCustomizing: (value: boolean) => void
  reorder: (fromId: DashboardWidgetId, toId: DashboardWidgetId) => void
  toggleVisibility: (id: DashboardWidgetId) => void
  resetLayout: () => void
}

export const useDashboardLayoutStore = create<DashboardLayoutState>()(
  persist(
    (set, get) => ({
      layout: DEFAULT_LAYOUT,
      isCustomizing: false,

      setCustomizing: (value) => set({ isCustomizing: value }),

      reorder: (fromId, toId) => {
        const layout = [...get().layout]
        const fromIndex = layout.findIndex((w) => w.id === fromId)
        const toIndex = layout.findIndex((w) => w.id === toId)
        if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return

        const [moved] = layout.splice(fromIndex, 1)
        layout.splice(toIndex, 0, moved)
        set({ layout })
      },

      toggleVisibility: (id) => {
        set({
          layout: get().layout.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)),
        })
      },

      resetLayout: () => set({ layout: DEFAULT_LAYOUT }),
    }),
    { name: "dashboard-widget-layout" }
  )
)
