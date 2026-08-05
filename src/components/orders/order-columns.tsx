import type { ColumnDef } from "@tanstack/react-table"
import { Eye, MoreHorizontal, Trash2 } from "lucide-react"

import type { Order } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusBadge } from "@/components/common/status-badge"
import { selectColumn } from "@/components/tables/data-table-column-header"
import { formatCurrency, formatDate, getInitials } from "@/lib/format"

interface OrderColumnsOptions {
  onView: (order: Order) => void
  onDelete: (order: Order) => void
}

export function getOrderColumns({ onView, onDelete }: OrderColumnsOptions): ColumnDef<Order>[] {
  return [
    selectColumn<Order>(),
    {
      accessorKey: "orderNumber",
      header: "Order",
      cell: ({ row }) => (
        <span className="font-mono text-sm font-medium text-foreground">{row.original.orderNumber}</span>
      ),
    },
    {
      accessorKey: "customerName",
      header: "Customer",
      cell: ({ row }) => {
        const order = row.original
        return (
          <div className="flex items-center gap-2.5">
            <Avatar className="h-7 w-7">
              <AvatarImage src={order.customerAvatar} alt={order.customerName} />
              <AvatarFallback className="text-[10px]">{getInitials(order.customerName)}</AvatarFallback>
            </Avatar>
            <span className="truncate font-medium text-foreground">{order.customerName}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "items",
      header: "Items",
      enableSorting: false,
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.items.reduce((sum, i) => sum + i.quantity, 0)} items
        </span>
      ),
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => <span className="font-mono font-medium">{formatCurrency(row.original.total)}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "paymentStatus",
      header: "Payment",
      cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} />,
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.createdAt)}</span>,
    },
    {
      id: "actions",
      header: "",
      enableHiding: false,
      cell: ({ row }) => {
        const order = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()} aria-label="Open row actions menu">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(order)}>
                <Eye className="h-3.5 w-3.5" />
                View details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(order)} className="text-destructive focus:text-destructive">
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
