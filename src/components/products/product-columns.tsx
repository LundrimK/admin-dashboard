import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, Star, Trash2 } from "lucide-react"

import type { Product } from "@/types"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusBadge } from "@/components/common/status-badge"
import { selectColumn } from "@/components/tables/data-table-column-header"
import { formatCurrency, formatNumber } from "@/lib/format"

interface ProductColumnsOptions {
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

export function getProductColumns({ onEdit, onDelete }: ProductColumnsOptions): ColumnDef<Product>[] {
  return [
    selectColumn<Product>(),
    {
      accessorKey: "name",
      header: "Product",
      cell: ({ row }) => {
        const product = row.original
        return (
          <div className="flex items-center gap-3">
            <img
              src={product.image}
              alt={product.name}
              className="h-9 w-9 shrink-0 rounded-md border border-border object-cover"
            />
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{product.name}</p>
              <p className="truncate text-xs text-muted-foreground">{product.sku}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => <Badge variant="outline">{row.original.category}</Badge>,
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => <span className="font-mono font-medium">{formatCurrency(row.original.price)}</span>,
    },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => <span className="font-mono">{formatNumber(row.original.stock)}</span>,
    },
    {
      accessorKey: "rating",
      header: "Rating",
      cell: ({ row }) => (
        <span className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-warning text-warning" />
          {row.original.rating.toFixed(1)}
        </span>
      ),
    },
    {
      accessorKey: "sales",
      header: "Sales",
      cell: ({ row }) => <span className="font-mono text-muted-foreground">{formatNumber(row.original.sales)}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "",
      enableHiding: false,
      cell: ({ row }) => {
        const product = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()} aria-label="Open row actions menu">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(product)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(product)} className="text-destructive focus:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
      size: 48,
    },
  ]
}
