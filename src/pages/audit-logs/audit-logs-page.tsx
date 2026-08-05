import { useMemo, useState } from "react"
import type { ColumnDef, SortingState } from "@tanstack/react-table"
import { CheckCircle2, ScrollText, XCircle } from "lucide-react"

import type { AuditLogEntry } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
import { auditLogs as seedLogs } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { exportToCsv } from "@/utils/export"
import { formatDateTime, getInitials } from "@/lib/format"

const RESOURCE_OPTIONS = ["all", ...Array.from(new Set(seedLogs.map((l) => l.resource)))]

export default function AuditLogsPage() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [resourceFilter, setResourceFilter] = useState("all")
  const [sorting, setSorting] = useState<SortingState>([{ id: "timestamp", desc: true }])

  const filtered = useMemo(() => {
    let result = seedLogs
    if (resourceFilter !== "all") result = result.filter((l) => l.resource === resourceFilter)
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (l) => l.actor.toLowerCase().includes(q) || l.action.toLowerCase().includes(q)
      )
    }
    return result
  }, [resourceFilter, debouncedSearch])

  const columns: ColumnDef<AuditLogEntry>[] = useMemo(
    () => [
      {
        accessorKey: "actor",
        header: "Actor",
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar className="h-7 w-7">
              <AvatarImage src={row.original.actorAvatar} alt={row.original.actor} />
              <AvatarFallback className="text-[10px]">{getInitials(row.original.actor)}</AvatarFallback>
            </Avatar>
            <span className="font-medium text-foreground">{row.original.actor}</span>
          </div>
        ),
      },
      {
        accessorKey: "action",
        header: "Action",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.action} <span className="font-medium text-foreground">{row.original.resource}</span>
          </span>
        ),
      },
      {
        accessorKey: "resourceId",
        header: "Resource ID",
        cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.resourceId}</span>,
      },
      {
        accessorKey: "ipAddress",
        header: "IP Address",
        cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.ipAddress}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.status === "success" ? (
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Success
            </Badge>
          ) : (
            <Badge variant="destructive" className="gap-1">
              <XCircle className="h-3 w-3" />
              Failure
            </Badge>
          ),
      },
      {
        accessorKey: "timestamp",
        header: "Timestamp",
        cell: ({ row }) => <span className="text-muted-foreground">{formatDateTime(row.original.timestamp)}</span>,
      },
    ],
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description={`${seedLogs.length} events recorded.`}
        actions={
          <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "audit-logs")}>
            Export CSV
          </Button>
        }
      />

      {seedLogs.length === 0 ? (
        <EmptyState icon={ScrollText} title="No audit logs yet" description="System and user activity will appear here." />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by actor or action..."
              className="sm:max-w-64"
            />
            <Select value={resourceFilter} onValueChange={setResourceFilter}>
              <SelectTrigger className="sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RESOURCE_OPTIONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r === "all" ? "All resources" : r}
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
            getRowId={(row) => row.id}
            emptyState={
              <EmptyState
                title="No logs match your filters"
                description="Try adjusting your search or resource filter."
                className="border-0 py-6"
              />
            }
          />
        </div>
      )}
    </div>
  )
}
