import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { AuthUser } from "@/types"
import { api, getApiError } from "@/lib/api"
import { extractUserFromJwt } from "@/lib/jwt"

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  isLocked: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  lock: () => void
  unlock: (password: string) => Promise<boolean>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isLocked: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const response = await api.post("/api/v1/auth/login", { email, password })
          const { accessToken, refreshToken } = response.data

          // Store tokens
          localStorage.setItem("accessToken", accessToken)
          localStorage.setItem("refreshToken", refreshToken)

          // Decode JWT to get user info
          const jwtUser = extractUserFromJwt(accessToken)

          const user: AuthUser = {
            id: jwtUser?.id || "",
            name: jwtUser?.name || email,
            email: jwtUser?.email || email,
            avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(jwtUser?.name || email)}`,
            role: (jwtUser?.role?.toLowerCase() as AuthUser["role"]) || "viewer",
          }

          set({ user, isAuthenticated: true, isLoading: false, isLocked: false })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: getApiError(error) }
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true })
        try {
          // 1. Create the account
          await api.post("/api/v1/auth/register", { name, email, password })

          // 2. Auto-login after registration
          const loginResponse = await api.post("/api/v1/auth/login", { email, password })
          const { accessToken, refreshToken } = loginResponse.data

          localStorage.setItem("accessToken", accessToken)
          localStorage.setItem("refreshToken", refreshToken)

          const jwtUser = extractUserFromJwt(accessToken)

          const user: AuthUser = {
            id: jwtUser?.id || "",
            name: jwtUser?.name || name,
            email: jwtUser?.email || email,
            avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
            role: (jwtUser?.role?.toLowerCase() as AuthUser["role"]) || "admin",
          }

          set({ user, isAuthenticated: true, isLoading: false, isLocked: false })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: getApiError(error) }
        }
      },

      logout: () => {
        localStorage.removeItem("accessToken")
        localStorage.removeItem("refreshToken")
        set({ user: null, isAuthenticated: false, isLocked: false })
      },

      lock: () => set({ isLocked: true }),

      unlock: async (password) => {
        const { user } = get()
        if (!user) return false

        try {
          // Verify password by calling login
          const response = await api.post("/api/v1/auth/login", {
            email: user.email,
            password,
          })
          const { accessToken, refreshToken } = response.data
          localStorage.setItem("accessToken", accessToken)
          localStorage.setItem("refreshToken", refreshToken)
          set({ isLocked: false })
          return true
        } catch {
          return false
        }
      },
    }),
    {
      name: "dashboard-auth",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isLocked: state.isLocked,
      }),
    }
  )
)