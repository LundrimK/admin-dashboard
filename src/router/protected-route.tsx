import { Navigate, Outlet, useLocation } from "react-router-dom"

import { useAuthStore } from "@/store"

export function ProtectedRoute() {
  const { isAuthenticated, isLocked } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (isLocked) {
    return <Navigate to="/lock" state={{ from: location }} replace />
  }

  return <Outlet />
}
