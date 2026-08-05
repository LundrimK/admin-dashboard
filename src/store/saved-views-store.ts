import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { SavedView, SavedViewFilters } from "@/types"

interface SavedViewsState {
  views: SavedView[]
  saveView: (pageKey: string, name: string, filters: SavedViewFilters) => SavedView
  deleteView: (id: string) => void
  renameView: (id: string, name: string) => void
}

export const useSavedViewsStore = create<SavedViewsState>()(
  persist(
    (set, get) => ({
      views: [],

      saveView: (pageKey, name, filters) => {
        const newView: SavedView = {
          id: `VIEW-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          pageKey,
          name,
          createdAt: new Date().toISOString(),
          ...filters,
        }
        set({ views: [...get().views, newView] })
        return newView
      },

      deleteView: (id) => {
        set({ views: get().views.filter((v) => v.id !== id) })
      },

      renameView: (id, name) => {
        set({ views: get().views.map((v) => (v.id === id ? { ...v, name } : v)) })
      },
    }),
    { name: "dashboard-saved-views" }
  )
)
