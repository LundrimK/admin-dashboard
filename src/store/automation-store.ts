import { create } from "zustand"

import type { Automation, AutomationRunLogEntry } from "@/types"
import { automations as seedAutomations } from "@/data"
import { simulateAutomation } from "@/lib/automation-engine"

interface AutomationState {
  automations: Automation[]
  runLog: AutomationRunLogEntry[]
  addAutomation: (automation: Automation) => void
  updateAutomation: (id: string, patch: Partial<Automation>) => void
  deleteAutomation: (id: string) => void
  toggleAutomation: (id: string) => void
  runAutomation: (id: string) => { matchedCount: number; evaluatedCount: number }
}

export const useAutomationStore = create<AutomationState>()((set, get) => ({
  automations: seedAutomations,
  runLog: [],

  addAutomation: (automation) => {
    set({ automations: [automation, ...get().automations] })
  },

  updateAutomation: (id, patch) => {
    set({
      automations: get().automations.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    })
  },

  deleteAutomation: (id) => {
    set({ automations: get().automations.filter((a) => a.id !== id) })
  },

  toggleAutomation: (id) => {
    set({
      automations: get().automations.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled } : a
      ),
    })
  },

  runAutomation: (id) => {
    const automation = get().automations.find((a) => a.id === id)
    if (!automation) return { matchedCount: 0, evaluatedCount: 0 }

    const { logEntries, evaluatedCount, matchedCount } = simulateAutomation(automation)

    set({
      runLog: [...logEntries, ...get().runLog].slice(0, 200),
      automations: get().automations.map((a) =>
        a.id === id
          ? { ...a, lastRunAt: new Date().toISOString(), runCount: a.runCount + matchedCount }
          : a
      ),
    })

    return { matchedCount, evaluatedCount }
  },
}))
