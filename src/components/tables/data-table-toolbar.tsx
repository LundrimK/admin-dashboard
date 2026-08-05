import type { ReactNode } from "react"
import type { Table } from "@tanstack/react-table"
import { Download, Printer, SlidersHorizontal, Trash2, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toLabel } from "@/lib/format"

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  onBulkDelete?: () => void
  onExportCsv?: () => void
  onExportExcel?: () => void
  onPrint?: () => void
  filters?: ReactNode
}

export function DataTableToolbar<TData>({
  table,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  onBulkDelete,
  onExportCsv,
  onExportExcel,
  onPrint,
  filters,
}: DataTableToolbarProps<TData>) {
  const selectedCount = table.getFilteredSelectedRowModel().rows.length

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-64">
          <Input
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-8"
          />
          {searchValue && (
            <button
              onClick={() => onSearchChange("")}
              className="focus-ring absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {filters}
      </div>

      <div className="flex items-center gap-2">
        {selectedCount > 0 && onBulkDelete && (
          <Button variant="outline" size="sm" onClick={onBulkDelete} className="text-destructive hover:text-destructive">
            <Trash2 className="h-3.5 w-3.5" />
            Delete ({selectedCount})
          </Button>
        )}

        {(onExportCsv || onExportExcel || onPrint) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onExportCsv && <DropdownMenuItem onClick={onExportCsv}>Export as CSV</DropdownMenuItem>}
              {onExportExcel && <DropdownMenuItem onClick={onExportExcel}>Export as Excel</DropdownMenuItem>}
              {onPrint && (
                <DropdownMenuItem onClick={onPrint}>
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {table
              .getAllColumns()
              .filter((col) => col.getCanHide())
              .map((col) => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  checked={col.getIsVisible()}
                  onCheckedChange={(value) => col.toggleVisibility(!!value)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {toLabel(col.id)}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
