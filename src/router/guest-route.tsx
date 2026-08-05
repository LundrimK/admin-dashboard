import { Navigate, Outlet } from "react-router-dom"

import { useAuthStore } from "@/store"

/**
 * Prevents an already-authenticated (and unlocked) user from seeing
 * login/register/forgot-password pages — sends them back to the dashboard.
 */
export function GuestRoute() {
  const { isAuthenticated, isLocked } = useAuthStore()

  if (isAuthenticated && !isLocked) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
