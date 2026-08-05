import { useMemo, useState } from "react"
import type { ColumnDef, SortingState, RowSelectionState } from "@tanstack/react-table"
import { toast } from "sonner"
import { MessageCircle, MoreHorizontal, Ticket as TicketIcon } from "lucide-react"

import type { Ticket, TicketStatus, Priority, SavedView } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusBadge } from "@/components/common/status-badge"
import { CommentThread } from "@/components/common/comment-thread"
import { ActivityCursorStrip } from "@/components/common/activity-cursor-strip"
import { DataTable, SavedViewsBar, BulkEditBar } from "@/components/tables"
import { selectColumn } from "@/components/tables/data-table-column-header"
import { tickets as seedTickets } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { useActivityCursorStore, useAuthStore } from "@/store"
import { formatDateTime, formatRelativeTime, getInitials } from "@/lib/format"

const STATUS_OPTIONS: (TicketStatus | "all")[] = ["all", "open", "in_progress", "resolved", "closed"]
const PRIORITY_COLORS: Record<Priority, string> = {
  low: "bg-muted-foreground",
  medium: "bg-primary",
  high: "bg-warning",
  urgent: "bg-destructive",
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>(seedTickets)
  const recordTouch = useActivityCursorStore((s) => s.recordTouch)
  const { user } = useAuthStore()
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [statusFilter, setStatusFilter] = useState("all")
  const [sorting, setSorting] = useState<SortingState>([{ id: "updatedAt", desc: true }])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [viewingTicket, setViewingTicket] = useState<Ticket | null>(null)
  const [activeViewId, setActiveViewId] = useState<string | null>(null)
  const [isBulkUpdating, setIsBulkUpdating] = useState(false)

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

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "all"

  const filtered = useMemo(() => {
    let result = tickets
    if (statusFilter !== "all") result = result.filter((t) => t.status === statusFilter)
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (t) => t.subject.toLowerCase().includes(q) || t.customerName.toLowerCase().includes(q)
      )
    }
    return result
  }, [tickets, statusFilter, debouncedSearch])

  function updateStatus(id: string, status: TicketStatus) {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
    setViewingTicket((prev) => (prev && prev.id === id ? { ...prev, status } : prev))
    if (user) {
      recordTouch({
        resourceType: "ticket",
        resourceId: id,
        actorId: user.id,
        actorName: user.name,
        actorAvatar: user.avatar,
        action: `changed status to "${status.replace("_", " ")}"`,
      })
    }
    toast.success("Ticket status updated")
  }

  async function handleBulkStatusUpdate(value: string) {
    const status = value as TicketStatus
    const selectedIds = Object.keys(rowSelection)
    setIsBulkUpdating(true)

    await new Promise((resolve) => setTimeout(resolve, 500))

    setTickets((prev) =>
      prev.map((t) => (selectedIds.includes(t.id) ? { ...t, status } : t))
    )

    if (user) {
      selectedIds.forEach((ticketId) => {
        recordTouch({
          resourceType: "ticket",
          resourceId: ticketId,
          actorId: user.id,
          actorName: user.name,
          actorAvatar: user.avatar,
          action: `changed status to "${status.replace("_", " ")}" (bulk update)`,
        })
      })
    }

    setIsBulkUpdating(false)
    setRowSelection({})
    toast.success(`Updated status for ${selectedIds.length} ticket(s)`)
  }

  const columns: ColumnDef<Ticket>[] = useMemo(
    () => [
      selectColumn<Ticket>(),
      {
        accessorKey: "subject",
        header: "Ticket",
        cell: ({ row }) => {
          const t = row.original
          return (
            <button onClick={() => setViewingTicket(t)} className="flex max-w-xs items-center gap-3 text-left">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarImage src={t.customerAvatar} alt={t.customerName} />
                <AvatarFallback className="text-xs">{getInitials(t.customerName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{t.subject}</p>
                <p className="truncate text-xs text-muted-foreground">{t.customerName}</p>
              </div>
            </button>
          )
        },
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => (
          <span className="flex items-center gap-1.5 capitalize">
            <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_COLORS[row.original.priority]}`} />
            {row.original.priority}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "assignedTo",
        header: "Assigned To",
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.assignedTo ?? "Unassigned"}</span>,
      },
      {
        accessorKey: "messageCount",
        header: "Messages",
        cell: ({ row }) => (
          <span className="flex items-center gap-1 text-muted-foreground">
            <MessageCircle className="h-3.5 w-3.5" />
            {row.original.messageCount}
          </span>
        ),
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) => <span className="text-muted-foreground">{formatRelativeTime(row.original.updatedAt)}</span>,
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()} aria-label="Open row actions menu">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setViewingTicket(row.original)}>View details</DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateStatus(row.original.id, "resolved")}>
                Mark resolved
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateStatus(row.original.id, "closed")}>
                Close ticket
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
        size: 48,
      },
    ],
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Tickets" description={`${tickets.length} support tickets.`} />

      {tickets.length === 0 ? (
        <EmptyState icon={TicketIcon} title="No tickets yet" description="Tickets will appear here once submitted." />
      ) : (
        <div className="space-y-3">
          <SavedViewsBar
            pageKey="tickets"
            activeViewId={activeViewId}
            onSelectView={handleSelectView}
            currentFilters={{ search, filters: { status: statusFilter }, sorting }}
            hasActiveFilters={hasActiveFilters}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setActiveViewId(null)
              }}
              placeholder="Search tickets..."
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
                    {s === "all" ? "All statuses" : s.replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                title="No tickets match your filters"
                description="Try adjusting your search or status filter."
                className="border-0 py-6"
              />
            }
          />

          <BulkEditBar
            selectedCount={Object.keys(rowSelection).length}
            onClear={() => setRowSelection({})}
            fieldLabel="status"
            options={STATUS_OPTIONS.filter((s) => s !== "all").map((s) => ({
              value: s,
              label: s.replace("_", " "),
            }))}
            onApply={handleBulkStatusUpdate}
            isApplying={isBulkUpdating}
          />
        </div>
      )}

      <Sheet open={!!viewingTicket} onOpenChange={(open) => !open && setViewingTicket(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {viewingTicket && (
            <>
              <SheetHeader>
                <SheetTitle>{viewingTicket.subject}</SheetTitle>
                <SheetDescription>
                  Opened {formatDateTime(viewingTicket.createdAt)}
                </SheetDescription>
              </SheetHeader>
              <div className="border-b border-border pb-3">
                <ActivityCursorStrip resourceType="ticket" resourceId={viewingTicket.id} />
              </div>
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={viewingTicket.customerAvatar} alt={viewingTicket.customerName} />
                    <AvatarFallback>{getInitials(viewingTicket.customerName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">{viewingTicket.customerName}</p>
                    <p className="text-xs text-muted-foreground">Requester</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border border-border p-3">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <div className="mt-1">
                      <Select
                        value={viewingTicket.status}
                        onValueChange={(v) => updateStatus(viewingTicket.id, v as TicketStatus)}
                      >
                        <SelectTrigger className="h-7 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(["open", "in_progress", "resolved", "closed"] as TicketStatus[]).map((s) => (
                            <SelectItem key={s} value={s} className="text-xs capitalize">
                              {s.replace("_", " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="rounded-md border border-border p-3">
                    <p className="text-xs text-muted-foreground">Priority</p>
                    <Badge variant="outline" className="mt-1.5 capitalize">
                      <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_COLORS[viewingTicket.priority]}`} />
                      {viewingTicket.priority}
                    </Badge>
                  </div>
                </div>

                <div className="rounded-md border border-border p-3">
                  <p className="text-xs text-muted-foreground">Assigned to</p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {viewingTicket.assignedTo ?? "Unassigned"}
                  </p>
                </div>

                <div className="rounded-md border border-border p-3">
                  <p className="text-xs text-muted-foreground">Activity</p>
                  <p className="mt-1 text-sm text-foreground">
                    {viewingTicket.messageCount} messages exchanged &middot; last updated{" "}
                    {formatRelativeTime(viewingTicket.updatedAt)}
                  </p>
                </div>

                <CommentThread resourceType="ticket" resourceId={viewingTicket.id} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
