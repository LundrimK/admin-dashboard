import { useState } from "react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { useAchievementStore } from "@/store/achievement-store"
import { useFeatureFlag } from "@/store/feature-flags-store"
import { DataTablePagination } from "./data-table-pagination"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  sorting: SortingState
  onSortingChange: (sorting: SortingState) => void
  columnFilters?: ColumnFiltersState
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void
  columnVisibility?: VisibilityState
  onColumnVisibilityChange?: (visibility: VisibilityState) => void
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (selection: RowSelectionState) => void
  getRowId?: (row: TData) => string
  emptyState?: React.ReactNode
  stickyHeader?: boolean
}

export function DataTable<TData, TValue>({
  columns,
  data,
  sorting,
  onSortingChange,
  columnFilters = [],
  onColumnFiltersChange,
  columnVisibility = {},
  onColumnVisibilityChange,
  rowSelection = {},
  onRowSelectionChange,
  getRowId,
  emptyState,
  stickyHeader = true,
}: DataTableProps<TData, TValue>) {
  const [internalPageIndex, setInternalPageIndex] = useState(0)
  const compact = useFeatureFlag("compact_tables")

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters, columnVisibility, rowSelection },
    enableRowSelection: true,
    getRowId,
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater
      onSortingChange(next)
      if (next.length > 0) useAchievementStore.getState().unlock("table_sorter")
    },
    onColumnFiltersChange: (updater) => {
      if (!onColumnFiltersChange) return
      const next = typeof updater === "function" ? updater(columnFilters) : updater
      onColumnFiltersChange(next)
    },
    onColumnVisibilityChange: (updater) => {
      if (!onColumnVisibilityChange) return
      const next = typeof updater === "function" ? updater(columnVisibility) : updater
      onColumnVisibilityChange(next)
    },
    onRowSelectionChange: (updater) => {
      if (!onRowSelectionChange) return
      const next = typeof updater === "function" ? updater(rowSelection) : updater
      onRowSelectionChange(next)
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: (updater) => {
      const current = { pageIndex: internalPageIndex, pageSize: table.getState().pagination.pageSize }
      const next = typeof updater === "function" ? updater(current) : updater
      setInternalPageIndex(next.pageIndex)
    },
  })

  const rows = table.getRowModel().rows

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead
              className={cn(
                "bg-secondary/50",
                stickyHeader && "sticky top-0 z-10"
              )}
            >
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-border">
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort()
                    const sortDir = header.column.getIsSorted()
                    return (
                      <th
                        key={header.id}
                        className={cn(
                          "whitespace-nowrap text-left text-xs font-medium text-muted-foreground",
                          compact ? "px-3 py-1.5" : "px-4 py-2.5"
                        )}
                        style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            onClick={header.column.getToggleSortingHandler()}
                            className="focus-ring flex items-center gap-1 rounded transition-colors hover:text-foreground"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {sortDir === "asc" && <ArrowUp className="h-3 w-3" />}
                            {sortDir === "desc" && <ArrowDown className="h-3 w-3" />}
                            {!sortDir && <ArrowUpDown className="h-3 w-3 opacity-30" />}
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length ? (
                rows.map((row) => (
                  <tr
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    className="transition-colors hover:bg-surface-hover data-[state=selected]:bg-primary/5"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          "whitespace-nowrap text-foreground",
                          compact ? "px-3 py-1.5 text-xs" : "px-4 py-2.5"
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center">
                    {emptyState ?? (
                      <span className="text-sm text-muted-foreground">No results found.</span>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <DataTablePagination table={table} />
    </div>
  )
}
