import { useMemo, useState } from "react"
import type { SortingState, RowSelectionState } from "@tanstack/react-table"
import { toast } from "sonner"
import { ShoppingCart } from "lucide-react"

import type { Order, OrderStatus, SavedView } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DataTable, SavedViewsBar, BulkEditBar } from "@/components/tables"
import { getOrderColumns, OrderDetailSheet } from "@/components/orders"
import { orders as seedOrders } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { useActivityCursorStore, useAuthStore } from "@/store"
import { exportToCsv, exportToExcel } from "@/utils/export"

const STATUS_OPTIONS: (OrderStatus | "all")[] = [
  "all", "pending", "processing", "shipped", "delivered", "cancelled", "refunded",
]

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(seedOrders)
  const recordTouch = useActivityCursorStore((s) => s.recordTouch)
  const { user } = useAuthStore()
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const [viewingOrder, setViewingOrder] = useState<Order | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [activeViewId, setActiveViewId] = useState<string | null>(null)
  const [isBulkUpdating, setIsBulkUpdating] = useState(false)

  const filtered = useMemo(() => {
    let result = orders
    if (statusFilter !== "all") {
      result = result.filter((o) => o.status === statusFilter)
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (o) => o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)
      )
    }
    return result
  }, [orders, statusFilter, debouncedSearch])

  function handleStatusChange(orderId: string, status: OrderStatus) {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))
    setViewingOrder((prev) => (prev && prev.id === orderId ? { ...prev, status } : prev))
    if (user) {
      recordTouch({
        resourceType: "order",
        resourceId: orderId,
        actorId: user.id,
        actorName: user.name,
        actorAvatar: user.avatar,
        action: `changed status to "${status}"`,
      })
    }
    toast.success("Order status updated")
  }

  function handleDelete() {
    if (!deleteTarget) return
    setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id))
    toast.success(`Order ${deleteTarget.orderNumber} was removed`)
    setDeleteTarget(null)
  }

  function handleBulkDelete() {
    const selectedIds = Object.keys(rowSelection)
    setOrders((prev) => prev.filter((o) => !selectedIds.includes(o.id)))
    toast.success(`${selectedIds.length} order(s) removed`)
    setRowSelection({})
    setBulkDeleteOpen(false)
  }

  async function handleBulkStatusUpdate(value: string) {
    const status = value as OrderStatus
    const selectedIds = Object.keys(rowSelection)
    setIsBulkUpdating(true)

    // Simulate a brief batch-processing delay so the loading state reads
    // as real work rather than an instant no-op.
    await new Promise((resolve) => setTimeout(resolve, 500))

    setOrders((prev) =>
      prev.map((o) => (selectedIds.includes(o.id) ? { ...o, status } : o))
    )

    if (user) {
      selectedIds.forEach((orderId) => {
        recordTouch({
          resourceType: "order",
          resourceId: orderId,
          actorId: user.id,
          actorName: user.name,
          actorAvatar: user.avatar,
          action: `changed status to "${status}" (bulk update)`,
        })
      })
    }

    setIsBulkUpdating(false)
    setRowSelection({})
    toast.success(`Updated status for ${selectedIds.length} order(s)`)
  }

  function handleSelectView(view: SavedView | null) {
    if (view) {
      setSearch(view.search)
      setStatusFilter(view.filters.status ?? "all")
      setSorting(view.sorting)
      setActiveViewId(view.id)
    } else {
      setSearch("")
      setStatusFilter("all")
      setSorting([])
      setActiveViewId(null)
    }
  }

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "all" || sorting.length > 0

  const columns = useMemo(
    () =>
      getOrderColumns({
        onView: (order) => setViewingOrder(order),
        onDelete: (order) => setDeleteTarget(order),
      }),
    []
  )

  const selectedCount = Object.keys(rowSelection).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description={`${orders.length} orders across your store.`}
      />

      {orders.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="No orders yet" description="Orders will appear here once placed." />
      ) : (
        <div className="space-y-3">
          <SavedViewsBar
            pageKey="orders"
            activeViewId={activeViewId}
            onSelectView={handleSelectView}
            currentFilters={{ search, filters: { status: statusFilter }, sorting }}
            hasActiveFilters={hasActiveFilters}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setActiveViewId(null)
                }}
                placeholder="Search by order # or customer..."
                className="sm:max-w-64"
              />
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v)
                  setActiveViewId(null)
                }}
              >
                <SelectTrigger className="sm:w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s === "all" ? "All statuses" : s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "orders")}>
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportToExcel(filtered, "orders")}>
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
                title="No orders match your filters"
                description="Try adjusting your search or status filter."
                className="border-0 py-6"
              />
            }
          />

          <BulkEditBar
            selectedCount={selectedCount}
            onClear={() => setRowSelection({})}
            fieldLabel="status"
            options={STATUS_OPTIONS.filter((s) => s !== "all").map((s) => ({ value: s, label: s }))}
            onApply={handleBulkStatusUpdate}
            isApplying={isBulkUpdating}
            extraActions={
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-destructive hover:text-destructive"
                onClick={() => setBulkDeleteOpen(true)}
              >
                Delete
              </Button>
            }
          />
        </div>
      )}

      <OrderDetailSheet
        order={viewingOrder}
        onOpenChange={(open) => !open && setViewingOrder(null)}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete order"
        description={`Are you sure you want to delete order ${deleteTarget?.orderNumber}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title="Delete selected orders"
        description={`Are you sure you want to delete ${selectedCount} order(s)? This action cannot be undone.`}
        confirmLabel="Delete all"
        onConfirm={handleBulkDelete}
      />
    </div>
  )
}
