import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { AuthUser } from "@/types"

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, _password: string) => Promise<{ success: boolean; error?: string }>
  register: (name: string, email: string, _password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  lock: () => void
  unlock: (_password: string) => Promise<boolean>
  isLocked: boolean
}

const MOCK_USER: AuthUser = {
  id: "USR-0001",
  name: "Alex Morgan",
  email: "alex.morgan@company.com",
  avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=AlexMorgan",
  role: "admin",
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isLocked: false,

      login: async (email, _password) => {
        set({ isLoading: true })
        await delay(700)
        if (!email || !email.includes("@")) {
          set({ isLoading: false })
          return { success: false, error: "Please enter a valid email address." }
        }
        set({
          user: { ...MOCK_USER, email },
          isAuthenticated: true,
          isLoading: false,
          isLocked: false,
        })
        return { success: true }
      },

      register: async (name, email, _password) => {
        set({ isLoading: true })
        await delay(700)
        if (!name || !email.includes("@")) {
          set({ isLoading: false })
          return { success: false, error: "Please fill out all fields correctly." }
        }
        set({
          user: { ...MOCK_USER, name, email },
          isAuthenticated: true,
          isLoading: false,
          isLocked: false,
        })
        return { success: true }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, isLocked: false })
      },

      lock: () => set({ isLocked: true }),

      unlock: async (_password) => {
        await delay(500)
        set({ isLocked: false })
        return true
      },
    }),
    { name: "dashboard-auth" }
  )
)
