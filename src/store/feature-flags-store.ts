import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { FeatureFlagId } from "@/lib/feature-flags-catalog"
import { FEATURE_FLAG_CATALOG } from "@/lib/feature-flags-catalog"

function defaultFlags(): Record<FeatureFlagId, boolean> {
  return FEATURE_FLAG_CATALOG.reduce(
    (map, f) => ({ ...map, [f.id]: f.defaultEnabled }),
    {} as Record<FeatureFlagId, boolean>
  )
}

interface FeatureFlagsState {
  flags: Record<FeatureFlagId, boolean>
  toggleFlag: (id: FeatureFlagId) => void
  setFlag: (id: FeatureFlagId, enabled: boolean) => void
  resetToDefaults: () => void
}

export const useFeatureFlagsStore = create<FeatureFlagsState>()(
  persist(
    (set, get) => ({
      flags: defaultFlags(),

      toggleFlag: (id) => set({ flags: { ...get().flags, [id]: !get().flags[id] } }),

      setFlag: (id, enabled) => set({ flags: { ...get().flags, [id]: enabled } }),

      resetToDefaults: () => set({ flags: defaultFlags() }),
    }),
    {
      name: "dashboard-feature-flags",
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as Partial<FeatureFlagsState>),
        flags: { ...current.flags, ...(persisted as { flags?: Record<FeatureFlagId, boolean> })?.flags },
      }),
    }
  )
)

/** Convenience hook for reading a single flag's current value. */
export function useFeatureFlag(id: FeatureFlagId): boolean {
  return useFeatureFlagsStore((s) => s.flags[id])
}
