import { useState } from "react"
import { toast } from "sonner"
import { Plus, ShieldCheck, Users2, Pencil, Trash2, Lock, Loader2 } from "lucide-react"

import type { Role } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { useRoles } from "@/hooks/use-roles"
import { usePermissions } from "@/hooks/use-permissions"

export default function RolesPage() {
  const { roles, isLoading, createRole, updateRole, deleteRole } = useRoles()
  const { permissions } = usePermissions()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [selectedPerms, setSelectedPerms] = useState<string[]>([])
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  function openCreate() {
    setEditingRole(null)
    setName("")
    setDescription("")
    setSelectedPerms([])
    setDialogOpen(true)
  }

  function openEdit(role: Role) {
    setEditingRole(role)
    setName(role.name)
    setDescription(role.description)
    setSelectedPerms(role.permissions)
    setDialogOpen(true)
  }

  function togglePerm(key: string) {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    )
  }

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Role name is required")
      return
    }

    setIsSaving(true)
    const data = { name, description, permissions: selectedPerms }

    let success: boolean
    if (editingRole) {
      success = await updateRole(editingRole.id, data)
    } else {
      success = await createRole(data)
    }

    setIsSaving(false)
    if (success) setDialogOpen(false)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    await deleteRole(deleteTarget.id)
    setDeleteTarget(null)
  }

  const permGroups = Array.from(new Set(permissions.map((p) => p.group)))

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading roles...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role Management"
        description="Define roles and assign permissions across your organization."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create role
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                </div>
                {role.isSystem && (
                  <Badge variant="outline" className="gap-1">
                    <Lock className="h-3 w-3" />
                    System
                  </Badge>
                )}
              </div>
              <CardTitle className="mt-2">{role.name}</CardTitle>
              <CardDescription>{role.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-4 pt-0 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Users2 className="h-3.5 w-3.5" />
                {role.userCount} users
              </span>
              <span>{role.permissions.length} permissions</span>
            </CardContent>
            <CardFooter className="gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(role)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              {!role.isSystem && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteTarget(role)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingRole ? "Edit role" : "Create new role"}</DialogTitle>
            <DialogDescription>
              Define the name, description, and permissions for this role.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
            <div className="space-y-1.5">
              <Label htmlFor="role-name">Role name</Label>
              <Input
                id="role-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Content Editor"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role-desc">Description</Label>
              <Textarea
                id="role-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What can this role do?"
                rows={2}
              />
            </div>
            <div className="space-y-3">
              <Label>Permissions</Label>
              {permGroups.map((group) => (
                <div key={group} className="rounded-md border border-border p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {group}
                  </p>
                  <div className="space-y-2">
                    {permissions
                      .filter((p) => p.group === group)
                      .map((perm) => (
                        <label key={perm.id} className="flex cursor-pointer items-start gap-2.5">
                          <Checkbox
                            checked={selectedPerms.includes(perm.key)}
                            onCheckedChange={() => togglePerm(perm.key)}
                            className="mt-0.5"
                          />
                          <span>
                            <span className="block text-sm font-medium text-foreground">
                              {perm.label}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {perm.description}
                            </span>
                          </span>
                        </label>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingRole ? "Save changes" : "Create role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete role"
        description={`Are you sure you want to delete the "${deleteTarget?.name}" role? Users assigned to it will need a new role.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  )
}