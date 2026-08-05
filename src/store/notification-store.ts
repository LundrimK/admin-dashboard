import { create } from "zustand"

import type { NotificationItem } from "@/types"
import { notifications as seedNotifications } from "@/data"

interface NotificationState {
  notifications: NotificationItem[]
  unreadCount: number
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  removeNotification: (id: string) => void
  addNotification: (notification: Omit<NotificationItem, "id" | "timestamp" | "read">) => void
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  notifications: seedNotifications,
  unreadCount: seedNotifications.filter((n) => !n.read).length,

  markAsRead: (id) => {
    set({
      notifications: get().notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })
    set({ unreadCount: get().notifications.filter((n) => !n.read).length })
  },

  markAllAsRead: () => {
    set({
      notifications: get().notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })
  },

  removeNotification: (id) => {
    set({ notifications: get().notifications.filter((n) => n.id !== id) })
    set({ unreadCount: get().notifications.filter((n) => !n.read).length })
  },

  addNotification: (notification) => {
    const newNotification: NotificationItem = {
      ...notification,
      id: `LIVE-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      read: false,
    }
    set({
      notifications: [newNotification, ...get().notifications].slice(0, 100),
      unreadCount: get().unreadCount + 1,
    })
  },
}))
