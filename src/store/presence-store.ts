import { create } from "zustand"

import { SIMULATED_TEAMMATES, PRESENCE_ROUTES } from "@/data/presence"

export interface TeammatePresence {
  id: string
  name: string
  avatarSeed: string
  route: string
}

interface PresenceState {
  presence: TeammatePresence[]
  shuffle: () => void
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInitialPresence(): TeammatePresence[] {
  return SIMULATED_TEAMMATES.map((t) => ({
    ...t,
    route: pick(PRESENCE_ROUTES),
  }))
}

export const usePresenceStore = create<PresenceState>()((set, get) => ({
  presence: randomInitialPresence(),

  shuffle: () => {
    // Move a random subset of teammates to a new (possibly same) route,
    // rather than reshuffling everyone at once — feels more organic.
    const moversCount = Math.random() > 0.5 ? 1 : 2
    const indices = new Set<number>()
    while (indices.size < moversCount && indices.size < get().presence.length) {
      indices.add(Math.floor(Math.random() * get().presence.length))
    }

    set({
      presence: get().presence.map((p, i) =>
        indices.has(i) ? { ...p, route: pick(PRESENCE_ROUTES) } : p
      ),
    })
  },
}))
