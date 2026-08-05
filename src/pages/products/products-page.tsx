import { useMemo, useState } from "react"
import type { SortingState, RowSelectionState } from "@tanstack/react-table"
import { toast } from "sonner"
import { LayoutGrid, List, Package, Plus } from "lucide-react"

import type { Product, QueryFieldDef, QueryGroup, SavedView } from "@/types"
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
import { DataTable, SavedViewsBar, QueryBuilder } from "@/components/tables"
import {
  getProductColumns,
  ProductFormDialog,
  ProductGridCard,
  type ProductFormValues,
} from "@/components/products"
import { products as seedProducts, CATEGORY_DEFS } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { useUndoableAction } from "@/hooks/use-undoable-action"
import { exportToCsv, exportToExcel } from "@/utils/export"
import { emptyQueryGroup, filterByQuery } from "@/lib/query-engine"
import { cn } from "@/lib/utils"

const PRODUCT_QUERY_FIELDS: QueryFieldDef[] = [
  { key: "name", label: "Name", type: "text" },
  { key: "sku", label: "SKU", type: "text" },
  { key: "price", label: "Price", type: "number" },
  { key: "cost", label: "Cost", type: "number" },
  { key: "stock", label: "Stock", type: "number" },
  { key: "rating", label: "Rating", type: "number" },
  { key: "sales", label: "Sales", type: "number" },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "in_stock", label: "In Stock" },
      { value: "low_stock", label: "Low Stock" },
      { value: "out_of_stock", label: "Out of Stock" },
      { value: "discontinued", label: "Discontinued" },
    ],
  },
  {
    key: "category",
    label: "Category",
    type: "select",
    options: CATEGORY_DEFS.map((c) => ({ value: c.name, label: c.name })),
  },
]

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(seedProducts)
  const [view, setView] = useState<"table" | "grid">("table")
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const { trigger: triggerUndo } = useUndoableAction()
  const [activeViewId, setActiveViewId] = useState<string | null>(null)
  const [advancedQuery, setAdvancedQuery] = useState<QueryGroup>(emptyQueryGroup())

  const filtered = useMemo(() => {
    let result = products
    if (categoryFilter !== "all") {
      result = result.filter((p) => p.category === categoryFilter)
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      )
    }
    result = filterByQuery(result, advancedQuery)
    return result
  }, [products, categoryFilter, debouncedSearch, advancedQuery])

  function handleCreate() {
    setEditingProduct(null)
    setFormOpen(true)
  }

  function handleEdit(product: Product) {
    setEditingProduct(product)
    setFormOpen(true)
  }

  function deriveStatus(stock: number): Product["status"] {
    if (stock === 0) return "out_of_stock"
    if (stock < 20) return "low_stock"
    return "in_stock"
  }

  function handleSubmit(values: ProductFormValues) {
    setIsSubmitting(true)
    setTimeout(() => {
      const status = deriveStatus(values.stock)
      if (editingProduct) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? { ...p, ...values, status } : p))
        )
        toast.success("Product updated successfully")
      } else {
        const newProduct: Product = {
          id: `PRD-${String(products.length + 1).padStart(4, "0")}`,
          rating: 0,
          sales: 0,
          createdAt: new Date().toISOString(),
          image: values.image || `https://picsum.photos/seed/new${products.length + 1}/400/400`,
          ...values,
          status,
        }
        setProducts((prev) => [newProduct, ...prev])
        toast.success("Product added successfully")
      }
      setIsSubmitting(false)
      setFormOpen(false)
    }, 500)
  }

  function handleDelete() {
    if (!deleteTarget) return
    const removed = deleteTarget
    setProducts((prev) => prev.filter((p) => p.id !== removed.id))
    triggerUndo({
      message: `${removed.name} was removed`,
      onUndo: () => {
        setProducts((prev) => [removed, ...prev])
        toast.success(`${removed.name} restored`)
      },
    })
    setDeleteTarget(null)
  }

  function handleBulkDelete() {
    const selectedIds = Object.keys(rowSelection)
    const removed = products.filter((p) => selectedIds.includes(p.id))
    setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)))
    triggerUndo({
      message: `${removed.length} product(s) removed`,
      onUndo: () => {
        setProducts((prev) => [...removed, ...prev])
        toast.success(`${removed.length} product(s) restored`)
      },
    })
    setRowSelection({})
    setBulkDeleteOpen(false)
  }

  function handleSelectView(view: SavedView | null) {
    if (view) {
      setSearch(view.search)
      setCategoryFilter(view.filters.category ?? "all")
      setSorting(view.sorting)
      setAdvancedQuery(view.advancedQuery ?? emptyQueryGroup())
      setActiveViewId(view.id)
    } else {
      setSearch("")
      setCategoryFilter("all")
      setSorting([])
      setAdvancedQuery(emptyQueryGroup())
      setActiveViewId(null)
    }
  }

  const hasActiveFilters =
    search.trim() !== "" || categoryFilter !== "all" || sorting.length > 0 || advancedQuery.conditions.length > 0

  const columns = useMemo(
    () =>
      getProductColumns({
        onEdit: handleEdit,
        onDelete: (product) => setDeleteTarget(product),
      }),
    []
  )

  const selectedIds = Object.keys(rowSelection)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description={`${products.length} products in your catalog.`}
        actions={
          <Button size="sm" onClick={handleCreate}>
            <Plus className="h-4 w-4" />
            Add product
          </Button>
        }
      />

      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products yet"
          description="Add your first product to get started."
          action={
            <Button size="sm" onClick={handleCreate}>
              <Plus className="h-4 w-4" />
              Add product
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <SavedViewsBar
            pageKey="products"
            activeViewId={activeViewId}
            onSelectView={handleSelectView}
            currentFilters={{ search, filters: { category: categoryFilter }, sorting, advancedQuery }}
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
                placeholder="Search products..."
                className="sm:max-w-64"
              />
              <Select
                value={categoryFilter}
                onValueChange={(v) => {
                  setCategoryFilter(v)
                  setActiveViewId(null)
                }}
              >
                <SelectTrigger className="sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {CATEGORY_DEFS.map((c) => (
                    <SelectItem key={c.slug} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <QueryBuilder
                fields={PRODUCT_QUERY_FIELDS}
                value={advancedQuery}
                onChange={(q) => {
                  setAdvancedQuery(q)
                  setActiveViewId(null)
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              {selectedIds.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBulkDeleteOpen(true)}
                  className="text-destructive hover:text-destructive"
                >
                  Delete ({selectedIds.length})
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "products")}>
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportToExcel(filtered, "products")}>
                Export Excel
              </Button>
              <div className="flex items-center rounded-md border border-border p-0.5">
                <button
                  onClick={() => setView("table")}
                  className={cn(
                    "focus-ring flex h-7 w-7 items-center justify-center rounded transition-colors",
                    view === "table" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setView("grid")}
                  className={cn(
                    "focus-ring flex h-7 w-7 items-center justify-center rounded transition-colors",
                    view === "grid" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {view === "table" ? (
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
                  title="No products match your filters"
                  description="Try adjusting your search or category filter."
                  className="border-0 py-6"
                />
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No products match your filters"
              description="Try adjusting your search or category filter."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((product) => (
                <ProductGridCard
                  key={product.id}
                  product={product}
                  selected={!!rowSelection[product.id]}
                  onToggleSelect={() =>
                    setRowSelection((prev) => ({ ...prev, [product.id]: !prev[product.id] }))
                  }
                  onEdit={() => handleEdit(product)}
                  onDelete={() => setDeleteTarget(product)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editingProduct}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete product"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title="Delete selected products"
        description={`Are you sure you want to delete ${selectedIds.length} product(s)? This action cannot be undone.`}
        confirmLabel="Delete all"
        onConfirm={handleBulkDelete}
      />
    </div>
  )
}
