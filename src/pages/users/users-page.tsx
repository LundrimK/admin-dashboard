import { useMemo, useState } from "react"
import type { SortingState, RowSelectionState } from "@tanstack/react-table"
import { toast } from "sonner"
import { Plus, Upload, Users as UsersIcon } from "lucide-react"

import type { ImportFieldDef, User } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { DataTable, CsvImportWizard } from "@/components/tables"
import { getUserColumns, UserFormDialog, type UserFormValues } from "@/components/users"
import { users as seedUsers } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { useUndoableAction } from "@/hooks/use-undoable-action"
import { usePermission } from "@/hooks/use-permission"
import { useImpersonationStore } from "@/store"
import { exportToCsv, exportToExcel } from "@/utils/export"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const USER_IMPORT_FIELDS: ImportFieldDef[] = [
  { key: "name", label: "Full name", required: true },
  {
    key: "email",
    label: "Email",
    required: true,
    validate: (v) => (EMAIL_REGEX.test(v) ? null : "Not a valid email address"),
  },
  { key: "phone", label: "Phone", required: false },
  { key: "department", label: "Department", required: false },
  {
    key: "role",
    label: "Role",
    required: false,
    validate: (v) =>
      ["admin", "manager", "editor", "viewer"].includes(v.toLowerCase())
        ? null
        : "Must be admin, manager, editor, or viewer",
  },
]

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>(seedUsers)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const { trigger: triggerUndo } = useUndoableAction()
  const startImpersonation = useImpersonationStore((s) => s.startImpersonation)
  const canCreateUsers = usePermission("users.create")
  const canDeleteUsers = usePermission("users.delete")

  const filteredUsers = useMemo(() => {
    if (!debouncedSearch.trim()) return users
    const q = debouncedSearch.toLowerCase()
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    )
  }, [users, debouncedSearch])

  function handleCreate() {
    setEditingUser(null)
    setFormOpen(true)
  }

  function handleEdit(user: User) {
    setEditingUser(user)
    setFormOpen(true)
  }

  function handleSubmit(values: UserFormValues) {
    setIsSubmitting(true)
    setTimeout(() => {
      if (editingUser) {
        setUsers((prev) =>
          prev.map((u) => (u.id === editingUser.id ? { ...u, ...values } : u))
        )
        toast.success("User updated successfully")
      } else {
        const newUser: User = {
          id: `USR-${String(users.length + 1).padStart(4, "0")}`,
          avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(values.name)}`,
          joinedAt: new Date().toISOString(),
          lastActive: new Date().toISOString(),
          ...values,
        }
        setUsers((prev) => [newUser, ...prev])
        toast.success("User created successfully")
      }
      setIsSubmitting(false)
      setFormOpen(false)
    }, 500)
  }

  function handleDelete() {
    if (!deleteTarget) return
    const removed = deleteTarget
    setUsers((prev) => prev.filter((u) => u.id !== removed.id))
    triggerUndo({
      message: `${removed.name} was removed`,
      onUndo: () => {
        setUsers((prev) => [removed, ...prev])
        toast.success(`${removed.name} restored`)
      },
    })
    setDeleteTarget(null)
  }

  function handleBulkDelete() {
    const selectedIds = Object.keys(rowSelection)
    const removed = users.filter((u) => selectedIds.includes(u.id))
    setUsers((prev) => prev.filter((u) => !selectedIds.includes(u.id)))
    triggerUndo({
      message: `${removed.length} user(s) removed`,
      onUndo: () => {
        setUsers((prev) => [...removed, ...prev])
        toast.success(`${removed.length} user(s) restored`)
      },
    })
    setRowSelection({})
    setBulkDeleteOpen(false)
  }

  function handleImportUsers(records: User[]) {
    setUsers((prev) => [...records, ...prev])
    toast.success(`${records.length} user(s) imported successfully`)
  }

  const columns = useMemo(
    () =>
      getUserColumns({
        onEdit: handleEdit,
        onDelete: (user) => setDeleteTarget(user),
        onImpersonate: (user) => {
          startImpersonation(user)
          toast.success(`Now viewing as ${user.name}`, {
            description: `Role: ${user.role}. Some actions may be hidden based on their permissions.`,
          })
        },
      }),
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description={`Manage your organization's ${users.length} users and their access.`}
        actions={
          <>
            {canCreateUsers && (
              <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
                <Upload className="h-4 w-4" />
                Import CSV
              </Button>
            )}
            {canCreateUsers && (
              <Button size="sm" onClick={handleCreate}>
                <Plus className="h-4 w-4" />
                Add user
              </Button>
            )}
          </>
        }
      />

      {users.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users yet"
          description="Get started by adding your first user."
          action={
            canCreateUsers ? (
              <Button size="sm" onClick={handleCreate}>
                <Plus className="h-4 w-4" />
                Add user
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          <UsersTableToolbar
            search={search}
            setSearch={setSearch}
            selectedCount={Object.keys(rowSelection).length}
            onBulkDelete={() => setBulkDeleteOpen(true)}
            filteredUsers={filteredUsers}
            canDelete={canDeleteUsers}
          />
          <DataTable
            columns={columns}
            data={filteredUsers}
            sorting={sorting}
            onSortingChange={setSorting}
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            getRowId={(row) => row.id}
            emptyState={
              <EmptyState
                title="No users match your search"
                description="Try adjusting your search terms."
                className="border-0 py-6"
              />
            }
          />
        </div>
      )}

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={editingUser}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete user"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title="Delete selected users"
        description={`Are you sure you want to delete ${Object.keys(rowSelection).length} user(s)? This action cannot be undone.`}
        confirmLabel="Delete all"
        onConfirm={handleBulkDelete}
      />

      <CsvImportWizard<User>
        open={importOpen}
        onOpenChange={setImportOpen}
        entityLabel="Users"
        fields={USER_IMPORT_FIELDS}
        buildRecord={(mapped, i) => {
          const validRoles = ["admin", "manager", "editor", "viewer"] as const
          const role = validRoles.includes(mapped.role?.toLowerCase() as (typeof validRoles)[number])
            ? (mapped.role.toLowerCase() as (typeof validRoles)[number])
            : "viewer"

          return {
            id: `USR-IMPORT-${Date.now()}-${i}`,
            name: mapped.name,
            email: mapped.email,
            avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(mapped.name)}`,
            role,
            status: "active",
            phone: mapped.phone || "\u2014",
            location: "\u2014",
            department: mapped.department || "Unassigned",
            joinedAt: new Date().toISOString(),
            lastActive: new Date().toISOString(),
          }
        }}
        onImport={handleImportUsers}
      />
    </div>
  )
}

// Small internal component so the toolbar can access the table instance's
// column-visibility API without lifting the whole table up.
function UsersTableToolbar({
  search,
  setSearch,
  selectedCount,
  onBulkDelete,
  filteredUsers,
  canDelete,
}: {
  search: string
  setSearch: (v: string) => void
  selectedCount: number
  onBulkDelete: () => void
  filteredUsers: User[]
  canDelete: boolean
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-64">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="focus-ring flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div className="flex items-center gap-2">
        {selectedCount > 0 && canDelete && (
          <Button variant="outline" size="sm" onClick={onBulkDelete} className="text-destructive hover:text-destructive">
            Delete ({selectedCount})
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => exportToCsv(filteredUsers, "users")}>
          Export CSV
        </Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel(filteredUsers, "users")}>
          Export Excel
        </Button>
      </div>
    </div>
  )
}
