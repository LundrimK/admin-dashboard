import { useState, useEffect, useCallback } from "react"
import { api, getApiError } from "@/lib/api"
import { toast } from "sonner"
import type { Permission } from "@/types"

export function usePermissions() {
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchPermissions = useCallback(async () => {
    try {
      setIsLoading(true)
      const response = await api.get("/api/v1/permissions")
      // Map backend 'name' field to frontend 'label' field
      const mapped: Permission[] = response.data.map((p: any) => ({
        id: p.id,
        key: p.key,
        label: p.name,
        description: p.description,
        group: p.group,
      }))
      setPermissions(mapped)
    } catch (error) {
      toast.error(getApiError(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPermissions()
  }, [fetchPermissions])

  return { permissions, isLoading }
}