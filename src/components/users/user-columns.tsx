import type { ColumnDef } from "@tanstack/react-table"
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

import type { User } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusBadge } from "@/components/common/status-badge"
import { selectColumn } from "@/components/tables/data-table-column-header"
import { usePermission } from "@/hooks/use-permission"
import { formatDate, getInitials } from "@/lib/format"

interface UserColumnsOptions {
  onEdit: (user: User) => void
  onDelete: (user: User) => void
  onImpersonate: (user: User) => void
}

export function getUserColumns({ onEdit, onDelete, onImpersonate }: UserColumnsOptions): ColumnDef<User>[] {
  return [
    selectColumn<User>(),
    {
      accessorKey: "name",
      header: "User",
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => <Badge variant="outline" className="capitalize">{row.original.role}</Badge>,
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.department}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "location",
      header: "Location",
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.location}</span>,
    },
    {
      accessorKey: "joinedAt",
      header: "Joined",
      cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.joinedAt)}</span>,
    },
    {
      id: "actions",
      header: "",
      enableHiding: false,
      cell: ({ row }) => (
        <UserRowActions user={row.original} onEdit={onEdit} onDelete={onDelete} onImpersonate={onImpersonate} />
      ),
      size: 48,
    },
  ]
}

function UserRowActions({
  user,
  onEdit,
  onDelete,
  onImpersonate,
}: {
  user: User
  onEdit: (user: User) => void
  onDelete: (user: User) => void
  onImpersonate: (user: User) => void
}) {
  const canDelete = usePermission("users.delete")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()} aria-label="Open row actions menu">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onEdit(user)}>
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onImpersonate(user)}>
          <Eye className="h-3.5 w-3.5" />
          View as this user
        </DropdownMenuItem>
        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onDelete(user)} className="text-destructive focus:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
