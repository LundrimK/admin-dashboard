import { useMemo, useState } from "react"
import type { SortingState, RowSelectionState } from "@tanstack/react-table"
import { toast } from "sonner"
import { Plus, Briefcase } from "lucide-react"

import type { Employee } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DataTable } from "@/components/tables"
import { getEmployeeColumns, EmployeeFormDialog, type EmployeeFormValues } from "@/components/employees"
import { employees as seedEmployees } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { useUndoableAction } from "@/hooks/use-undoable-action"
import { exportToCsv, exportToExcel } from "@/utils/export"

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(seedEmployees)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const [formOpen, setFormOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const { trigger: triggerUndo } = useUndoableAction()

  const filtered = useMemo(() => {
    if (!debouncedSearch.trim()) return employees
    const q = debouncedSearch.toLowerCase()
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q)
    )
  }, [employees, debouncedSearch])

  function handleCreate() {
    setEditingEmployee(null)
    setFormOpen(true)
  }

  function handleEdit(employee: Employee) {
    setEditingEmployee(employee)
    setFormOpen(true)
  }

  function handleSubmit(values: EmployeeFormValues) {
    setIsSubmitting(true)
    setTimeout(() => {
      if (editingEmployee) {
        setEmployees((prev) =>
          prev.map((e) =>
            e.id === editingEmployee.id
              ? { ...e, ...values, manager: values.manager || undefined }
              : e
          )
        )
        toast.success("Employee updated successfully")
      } else {
        const newEmployee: Employee = {
          id: `EMP-${String(employees.length + 1).padStart(4, "0")}`,
          avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(values.name)}`,
          ...values,
          manager: values.manager || undefined,
        }
        setEmployees((prev) => [newEmployee, ...prev])
        toast.success("Employee added successfully")
      }
      setIsSubmitting(false)
      setFormOpen(false)
    }, 500)
  }

  function handleDelete() {
    if (!deleteTarget) return
    const removed = deleteTarget
    setEmployees((prev) => prev.filter((e) => e.id !== removed.id))
    triggerUndo({
      message: `${removed.name} was removed`,
      onUndo: () => {
        setEmployees((prev) => [removed, ...prev])
        toast.success(`${removed.name} restored`)
      },
    })
    setDeleteTarget(null)
  }

  function handleBulkDelete() {
    const selectedIds = Object.keys(rowSelection)
    const removed = employees.filter((e) => selectedIds.includes(e.id))
    setEmployees((prev) => prev.filter((e) => !selectedIds.includes(e.id)))
    triggerUndo({
      message: `${removed.length} employee(s) removed`,
      onUndo: () => {
        setEmployees((prev) => [...removed, ...prev])
        toast.success(`${removed.length} employee(s) restored`)
      },
    })
    setRowSelection({})
    setBulkDeleteOpen(false)
  }

  const columns = useMemo(
    () =>
      getEmployeeColumns({
        onEdit: handleEdit,
        onDelete: (employee) => setDeleteTarget(employee),
      }),
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        description={`${employees.length} team members across your organization.`}
        actions={
          <Button size="sm" onClick={handleCreate}>
            <Plus className="h-4 w-4" />
            Add employee
          </Button>
        }
      />

      {employees.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No employees yet"
          description="Add your first team member to get started."
          action={
            <Button size="sm" onClick={handleCreate}>
              <Plus className="h-4 w-4" />
              Add employee
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees..."
              className="sm:max-w-64"
            />
            <div className="flex items-center gap-2">
              {Object.keys(rowSelection).length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBulkDeleteOpen(true)}
                  className="text-destructive hover:text-destructive"
                >
                  Delete ({Object.keys(rowSelection).length})
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "employees")}>
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportToExcel(filtered, "employees")}>
                Export Excel
              </Button>
            </div>
          </div>
          <DataTable
            columns={columns}
            data={filtered}
            sorting={sorting}
            onSortingChange={setSorting}
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            getRowId={(row) => row.id}
            emptyState={
              <EmptyState
                title="No employees match your search"
                description="Try adjusting your search terms."
                className="border-0 py-6"
              />
            }
          />
        </div>
      )}

      <EmployeeFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        employee={editingEmployee}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete employee"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title="Delete selected employees"
        description={`Are you sure you want to delete ${Object.keys(rowSelection).length} employee(s)? This action cannot be undone.`}
        confirmLabel="Delete all"
        onConfirm={handleBulkDelete}
      />
    </div>
  )
}
