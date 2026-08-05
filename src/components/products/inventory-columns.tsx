import type { ColumnDef } from "@tanstack/react-table"
import { AlertTriangle } from "lucide-react"

import type { InventoryItem } from "@/types"
import { Badge } from "@/components/ui/badge"
import { selectColumn } from "@/components/tables/data-table-column-header"
import { formatDate, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

export function getInventoryColumns(): ColumnDef<InventoryItem>[] {
  return [
    selectColumn<InventoryItem>(),
    {
      accessorKey: "productName",
      header: "Product",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-foreground">{row.original.productName}</p>
          <p className="text-xs text-muted-foreground">{row.original.sku}</p>
        </div>
      ),
    },
    {
      accessorKey: "warehouse",
      header: "Warehouse",
      cell: ({ row }) => <Badge variant="outline">{row.original.warehouse}</Badge>,
    },
    {
      accessorKey: "quantity",
      header: "Quantity",
      cell: ({ row }) => {
        const { quantity, reorderLevel } = row.original
        const isLow = quantity <= reorderLevel
        return (
          <span className={cn("font-mono font-medium", isLow && "text-warning")}>
            {formatNumber(quantity)}
          </span>
        )
      },
    },
    {
      accessorKey: "reorderLevel",
      header: "Reorder Level",
      cell: ({ row }) => <span className="font-mono text-muted-foreground">{formatNumber(row.original.reorderLevel)}</span>,
    },
    {
      id: "alert",
      header: "Alert",
      cell: ({ row }) => {
        const { quantity, reorderLevel } = row.original
        if (quantity === 0) {
          return (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              Out of stock
            </Badge>
          )
        }
        if (quantity <= reorderLevel) {
          return (
            <Badge variant="warning" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              Reorder soon
            </Badge>
          )
        }
        return <Badge variant="success">Healthy</Badge>
      },
    },
    {
      accessorKey: "lastRestocked",
      header: "Last Restocked",
      cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.lastRestocked)}</span>,
    },
  ]
}
