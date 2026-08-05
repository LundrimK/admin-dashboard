import { useImpersonationStore } from "@/store"

/**
 * Returns whether the current effective user (real admin, or the
 * impersonated user if impersonation mode is active) has a given
 * permission. Use to gate write actions, admin-only buttons, and
 * restricted nav items throughout the app.
 */
export function usePermission(permissionKey: string): boolean {
  return useImpersonationStore((s) => s.hasPermission(permissionKey))
}
