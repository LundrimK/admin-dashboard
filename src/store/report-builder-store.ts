import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { Report, ReportBlock } from "@/types"

function randomId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`
}

function emptyReport(name = "Untitled report"): Report {
  const now = new Date().toISOString()
  return {
    id: randomId("REPORT"),
    name,
    blocks: [],
    createdAt: now,
    updatedAt: now,
  }
}

interface ReportBuilderState {
  reports: Report[]
  activeReportId: string | null
  createReport: (name?: string) => Report
  deleteReport: (id: string) => void
  renameReport: (id: string, name: string) => void
  setActiveReport: (id: string | null) => void
  addBlock: (reportId: string, block: ReportBlock, index?: number) => void
  updateBlock: (reportId: string, blockId: string, config: Record<string, string>) => void
  removeBlock: (reportId: string, blockId: string) => void
  reorderBlock: (reportId: string, fromId: string, toId: string) => void
}

export const useReportBuilderStore = create<ReportBuilderState>()(
  persist(
    (set, get) => ({
      reports: [],
      activeReportId: null,

      createReport: (name) => {
        const report = emptyReport(name)
        set({ reports: [...get().reports, report], activeReportId: report.id })
        return report
      },

      deleteReport: (id) => {
        set({
          reports: get().reports.filter((r) => r.id !== id),
          activeReportId: get().activeReportId === id ? null : get().activeReportId,
        })
      },

      renameReport: (id, name) => {
        set({
          reports: get().reports.map((r) => (r.id === id ? { ...r, name, updatedAt: new Date().toISOString() } : r)),
        })
      },

      setActiveReport: (id) => set({ activeReportId: id }),

      addBlock: (reportId, block, index) => {
        set({
          reports: get().reports.map((r) => {
            if (r.id !== reportId) return r
            const blocks = [...r.blocks]
            if (index === undefined) {
              blocks.push(block)
            } else {
              blocks.splice(index, 0, block)
            }
            return { ...r, blocks, updatedAt: new Date().toISOString() }
          }),
        })
      },

      updateBlock: (reportId, blockId, config) => {
        set({
          reports: get().reports.map((r) =>
            r.id !== reportId
              ? r
              : {
                  ...r,
                  blocks: r.blocks.map((b) => (b.id === blockId ? { ...b, config: { ...b.config, ...config } } : b)),
                  updatedAt: new Date().toISOString(),
                }
          ),
        })
      },

      removeBlock: (reportId, blockId) => {
        set({
          reports: get().reports.map((r) =>
            r.id !== reportId
              ? r
              : { ...r, blocks: r.blocks.filter((b) => b.id !== blockId), updatedAt: new Date().toISOString() }
          ),
        })
      },

      reorderBlock: (reportId, fromId, toId) => {
        set({
          reports: get().reports.map((r) => {
            if (r.id !== reportId) return r
            const blocks = [...r.blocks]
            const fromIndex = blocks.findIndex((b) => b.id === fromId)
            const toIndex = blocks.findIndex((b) => b.id === toId)
            if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return r
            const [moved] = blocks.splice(fromIndex, 1)
            blocks.splice(toIndex, 0, moved)
            return { ...r, blocks, updatedAt: new Date().toISOString() }
          }),
        })
      },
    }),
    { name: "dashboard-report-builder" }
  )
)

export { randomId as randomReportId }
