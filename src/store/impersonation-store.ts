import { create } from "zustand"

import type { User } from "@/types"
import { roles } from "@/data"

interface ImpersonationState {
  impersonatedUser: User | null
  startImpersonation: (user: User) => void
  stopImpersonation: () => void
  hasPermission: (permissionKey: string) => boolean
}

export const useImpersonationStore = create<ImpersonationState>()((set, get) => ({
  impersonatedUser: null,

  startImpersonation: (user) => set({ impersonatedUser: user }),

  stopImpersonation: () => set({ impersonatedUser: null }),

  hasPermission: (permissionKey) => {
    const { impersonatedUser } = get()
    // Not impersonating anyone = full admin access (the real logged-in user).
    if (!impersonatedUser) return true

    const role = roles.find((r) => r.name.toLowerCase() === impersonatedUser.role.toLowerCase())
    if (!role) return false
    return role.permissions.includes(permissionKey)
  },
}))
