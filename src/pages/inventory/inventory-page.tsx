import { useMemo, useState } from "react"
import type { SortingState, RowSelectionState } from "@tanstack/react-table"
import { AlertTriangle, PackageX, Warehouse } from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import { StatCard } from "@/components/common/stat-card"
import { EmptyState } from "@/components/common/empty-state"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DataTable } from "@/components/tables"
import { getInventoryColumns } from "@/components/products"
import { inventory as seedInventory } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { exportToCsv, exportToExcel } from "@/utils/export"

const WAREHOUSES = ["Main Warehouse", "West Coast Hub", "East Coast Hub", "Overflow Storage"]

export default function InventoryPage() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [warehouseFilter, setWarehouseFilter] = useState("all")
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const filtered = useMemo(() => {
    let result = seedInventory
    if (warehouseFilter !== "all") {
      result = result.filter((i) => i.warehouse === warehouseFilter)
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (i) => i.productName.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)
      )
    }
    return result
  }, [warehouseFilter, debouncedSearch])

  const columns = useMemo(() => getInventoryColumns(), [])

  const lowStockCount = seedInventory.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length
  const outOfStockCount = seedInventory.filter((i) => i.quantity === 0).length
  const totalUnits = seedInventory.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Track stock levels and reorder alerts across all warehouses."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Units" value={totalUnits.toLocaleString()} icon={Warehouse} />
        <StatCard label="Low Stock Items" value={lowStockCount} icon={AlertTriangle} />
        <StatCard label="Out of Stock" value={outOfStockCount} icon={PackageX} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product or SKU..."
            className="sm:max-w-64"
          />
          <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
            <SelectTrigger className="sm:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All warehouses</SelectItem>
              {WAREHOUSES.map((w) => (
                <SelectItem key={w} value={w}>
                  {w}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "inventory")}>
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportToExcel(filtered, "inventory")}>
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
            title="No inventory items match your filters"
            description="Try adjusting your search or warehouse filter."
            className="border-0 py-6"
          />
        }
      />
    </div>
  )
}
