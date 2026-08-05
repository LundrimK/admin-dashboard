import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import type { Employee } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { formatCurrency, formatDate, getInitials } from "@/lib/format"

interface EmployeeColumnsOptions {
  onEdit: (employee: Employee) => void
  onDelete: (employee: Employee) => void
}

export function getEmployeeColumns({ onEdit, onDelete }: EmployeeColumnsOptions): ColumnDef<Employee>[] {
  return [
    selectColumn<Employee>(),
    {
      accessorKey: "name",
      header: "Employee",
      cell: ({ row }) => {
        const emp = row.original
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={emp.avatar} alt={emp.name} />
              <AvatarFallback className="text-xs">{getInitials(emp.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{emp.name}</p>
              <p className="truncate text-xs text-muted-foreground">{emp.email}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => <span className="text-foreground">{row.original.role}</span>,
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row }) => <Badge variant="outline">{row.original.department}</Badge>,
    },
    {
      accessorKey: "manager",
      header: "Manager",
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.manager ?? "\u2014"}</span>,
    },
    {
      accessorKey: "salary",
      header: "Salary",
      cell: ({ row }) => <span className="font-mono">{formatCurrency(row.original.salary)}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "hireDate",
      header: "Hire Date",
      cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.hireDate)}</span>,
    },
    {
      id: "actions",
      header: "",
      enableHiding: false,
      cell: ({ row }) => {
        const emp = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()} aria-label="Open row actions menu">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(emp)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(emp)} className="text-destructive focus:text-destructive">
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
