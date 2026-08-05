import { useState, useEffect, useCallback } from "react"
import { api, getApiError } from "@/lib/api"
import { toast } from "sonner"
import type { Role } from "@/types"

export function useRoles() {
  const [roles, setRoles] = useState<Role[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchRoles = useCallback(async () => {
    try {
      setIsLoading(true)
      const response = await api.get("/api/v1/roles")
      setRoles(response.data)
    } catch (error) {
      toast.error(getApiError(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRoles()
  }, [fetchRoles])

  const createRole = async (data: { name: string; description: string; permissions: string[] }) => {
    try {
      await api.post("/api/v1/roles", data)
      toast.success("Role created successfully")
      await fetchRoles()
      return true
    } catch (error) {
      toast.error(getApiError(error))
      return false
    }
  }

  const updateRole = async (id: string, data: { name: string; description: string; permissions: string[] }) => {
    try {
      await api.put(`/api/v1/roles/${id}`, data)
      toast.success("Role updated successfully")
      await fetchRoles()
      return true
    } catch (error) {
      toast.error(getApiError(error))
      return false
    }
  }

  const deleteRole = async (id: string) => {
    try {
      await api.delete(`/api/v1/roles/${id}`)
      toast.success("Role deleted successfully")
      await fetchRoles()
      return true
    } catch (error) {
      toast.error(getApiError(error))
      return false
    }
  }

  return { roles, isLoading, fetchRoles, createRole, updateRole, deleteRole }
}