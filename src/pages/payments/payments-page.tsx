import { useMemo, useState } from "react"
import type { ColumnDef, SortingState, RowSelectionState } from "@tanstack/react-table"
import { CreditCard, Landmark, Wallet, Banknote } from "lucide-react"

import type { Payment } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { StatCard } from "@/components/common/stat-card"
import { StatusBadge } from "@/components/common/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DataTable } from "@/components/tables"
import { selectColumn } from "@/components/tables/data-table-column-header"
import { payments as seedPayments } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { exportToCsv, exportToExcel } from "@/utils/export"
import { formatCurrency, formatDateTime, toLabel } from "@/lib/format"

const METHOD_ICONS = {
  credit_card: CreditCard,
  paypal: Wallet,
  bank_transfer: Landmark,
  cash: Banknote,
}

const STATUS_OPTIONS = ["all", "completed", "pending", "failed", "refunded"]

export default function PaymentsPage() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [statusFilter, setStatusFilter] = useState("all")
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const filtered = useMemo(() => {
    let result = seedPayments
    if (statusFilter !== "all") {
      result = result.filter((p) => p.status === statusFilter)
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (p) => p.transactionId.toLowerCase().includes(q) || p.customerName.toLowerCase().includes(q)
      )
    }
    return result
  }, [statusFilter, debouncedSearch])

  const columns: ColumnDef<Payment>[] = useMemo(
    () => [
      selectColumn<Payment>(),
      {
        accessorKey: "transactionId",
        header: "Transaction ID",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.transactionId}</span>,
      },
      {
        accessorKey: "customerName",
        header: "Customer",
        cell: ({ row }) => <span className="font-medium text-foreground">{row.original.customerName}</span>,
      },
      {
        accessorKey: "method",
        header: "Method",
        cell: ({ row }) => {
          const Icon = METHOD_ICONS[row.original.method]
          return (
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Icon className="h-3.5 w-3.5" />
              {toLabel(row.original.method)}
            </span>
          )
        },
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => <span className="font-mono font-medium">{formatCurrency(row.original.amount)}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => <span className="text-muted-foreground">{formatDateTime(row.original.date)}</span>,
      },
    ],
    []
  )

  const totalCompleted = seedPayments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0)
  const totalPending = seedPayments.filter((p) => p.status === "pending").length
  const totalFailed = seedPayments.filter((p) => p.status === "failed").length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description={`${seedPayments.length} payment transactions.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Collected" value={formatCurrency(totalCompleted)} icon={CreditCard} />
        <StatCard label="Pending Payments" value={totalPending} icon={Wallet} />
        <StatCard label="Failed Payments" value={totalFailed} icon={Banknote} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payments..."
            className="sm:max-w-64"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s === "all" ? "All statuses" : s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "payments")}>
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportToExcel(filtered, "payments")}>
            Export Excel
          </Button>
        </div>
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
            title="No payments match your filters"
            description="Try adjusting your search or status filter."
            className="border-0 py-6"
          />
        }
      />
    </div>
  )
}
