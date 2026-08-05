import { useMemo, useState } from "react"
import type { SortingState, RowSelectionState } from "@tanstack/react-table"
import { toast } from "sonner"
import { Plus, UserCog } from "lucide-react"

import type { Customer } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DataTable } from "@/components/tables"
import { getCustomerColumns, CustomerFormDialog, CustomerDetailSheet, type CustomerFormValues } from "@/components/customers"
import { customers as seedCustomers } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { useUndoableAction } from "@/hooks/use-undoable-action"
import { useActivityCursorStore, useAuthStore } from "@/store"
import { exportToCsv, exportToExcel } from "@/utils/export"

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(seedCustomers)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const [formOpen, setFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null)
  const { trigger: triggerUndo } = useUndoableAction()
  const recordTouch = useActivityCursorStore((s) => s.recordTouch)
  const { user } = useAuthStore()

  const filtered = useMemo(() => {
    if (!debouncedSearch.trim()) return customers
    const q = debouncedSearch.toLowerCase()
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.company ?? "").toLowerCase().includes(q)
    )
  }, [customers, debouncedSearch])

  function handleCreate() {
    setEditingCustomer(null)
    setFormOpen(true)
  }

  function handleEdit(customer: Customer) {
    setEditingCustomer(customer)
    setFormOpen(true)
  }

  function handleSubmit(values: CustomerFormValues) {
    setIsSubmitting(true)
    setTimeout(() => {
      const address = {
        street: values.street,
        city: values.city,
        state: values.state ?? "",
        zip: values.zip,
        country: values.country,
      }

      if (editingCustomer) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === editingCustomer.id
              ? { ...c, ...values, company: values.company || undefined, address }
              : c
          )
        )
        if (user) {
          recordTouch({
            resourceType: "customer",
            resourceId: editingCustomer.id,
            actorId: user.id,
            actorName: user.name,
            actorAvatar: user.avatar,
            action: "edited the details",
          })
        }
        toast.success("Customer updated successfully")
      } else {
        const newCustomer: Customer = {
          id: `CUS-${String(customers.length + 1).padStart(4, "0")}`,
          avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(values.name)}`,
          totalOrders: 0,
          totalSpent: 0,
          joinedAt: new Date().toISOString(),
          ...values,
          company: values.company || undefined,
          address,
        }
        setCustomers((prev) => [newCustomer, ...prev])
        toast.success("Customer added successfully")
      }
      setIsSubmitting(false)
      setFormOpen(false)
    }, 500)
  }

  function handleDelete() {
    if (!deleteTarget) return
    const removed = deleteTarget
    setCustomers((prev) => prev.filter((c) => c.id !== removed.id))
    triggerUndo({
      message: `${removed.name} was removed`,
      onUndo: () => {
        setCustomers((prev) => [removed, ...prev])
        toast.success(`${removed.name} restored`)
      },
    })
    setDeleteTarget(null)
  }

  function handleBulkDelete() {
    const selectedIds = Object.keys(rowSelection)
    const removed = customers.filter((c) => selectedIds.includes(c.id))
    setCustomers((prev) => prev.filter((c) => !selectedIds.includes(c.id)))
    triggerUndo({
      message: `${removed.length} customer(s) removed`,
      onUndo: () => {
        setCustomers((prev) => [...removed, ...prev])
        toast.success(`${removed.length} customer(s) restored`)
      },
    })
    setRowSelection({})
    setBulkDeleteOpen(false)
  }

  const columns = useMemo(
    () =>
      getCustomerColumns({
        onView: (customer) => setViewingCustomer(customer),
        onEdit: handleEdit,
        onDelete: (customer) => setDeleteTarget(customer),
      }),
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description={`${customers.length} customers in your database.`}
        actions={
          <Button size="sm" onClick={handleCreate}>
            <Plus className="h-4 w-4" />
            Add customer
          </Button>
        }
      />

      {customers.length === 0 ? (
        <EmptyState
          icon={UserCog}
          title="No customers yet"
          description="Add your first customer to get started."
          action={
            <Button size="sm" onClick={handleCreate}>
              <Plus className="h-4 w-4" />
              Add customer
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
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
              <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "customers")}>
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportToExcel(filtered, "customers")}>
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
                title="No customers match your search"
                description="Try adjusting your search terms."
                className="border-0 py-6"
              />
            }
          />
        </div>
      )}

      <CustomerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        customer={editingCustomer}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      <CustomerDetailSheet
        customer={viewingCustomer}
        onOpenChange={(open) => !open && setViewingCustomer(null)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete customer"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title="Delete selected customers"
        description={`Are you sure you want to delete ${Object.keys(rowSelection).length} customer(s)? This action cannot be undone.`}
        confirmLabel="Delete all"
        onConfirm={handleBulkDelete}
      />
    </div>
  )
}
