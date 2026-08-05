import { useMemo, useState } from "react"
import type { ColumnDef, SortingState, RowSelectionState } from "@tanstack/react-table"
import { toast } from "sonner"
import { Eye, FileText, MoreHorizontal, Printer } from "lucide-react"

import type { Invoice } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusBadge } from "@/components/common/status-badge"
import { DataTable } from "@/components/tables"
import { selectColumn } from "@/components/tables/data-table-column-header"
import { invoices as seedInvoices } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { exportToCsv, exportToExcel } from "@/utils/export"
import { formatCurrency, formatDate } from "@/lib/format"

const STATUS_OPTIONS = ["all", "draft", "sent", "paid", "overdue", "cancelled"]

export default function InvoicesPage() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 250)
  const [statusFilter, setStatusFilter] = useState("all")
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null)

  const filtered = useMemo(() => {
    let result = seedInvoices
    if (statusFilter !== "all") {
      result = result.filter((i) => i.status === statusFilter)
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (i) => i.invoiceNumber.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q)
      )
    }
    return result
  }, [statusFilter, debouncedSearch])

  const columns: ColumnDef<Invoice>[] = useMemo(
    () => [
      selectColumn<Invoice>(),
      {
        accessorKey: "invoiceNumber",
        header: "Invoice",
        cell: ({ row }) => <span className="font-mono font-medium">{row.original.invoiceNumber}</span>,
      },
      {
        accessorKey: "customerName",
        header: "Customer",
        cell: ({ row }) => <span className="font-medium text-foreground">{row.original.customerName}</span>,
      },
      {
        accessorKey: "issueDate",
        header: "Issue Date",
        cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.issueDate)}</span>,
      },
      {
        accessorKey: "dueDate",
        header: "Due Date",
        cell: ({ row }) => <span className="text-muted-foreground">{formatDate(row.original.dueDate)}</span>,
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
              <DropdownMenuItem onClick={() => setViewingInvoice(row.original)}>
                <Eye className="h-3.5 w-3.5" />
                View invoice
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
      <PageHeader
        title="Invoices"
        description={`${seedInvoices.length} invoices issued.`}
      />

      {seedInvoices.length === 0 ? (
        <EmptyState icon={FileText} title="No invoices yet" description="Invoices will appear here once created." />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search invoices..."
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
              <Button variant="outline" size="sm" onClick={() => exportToCsv(filtered, "invoices")}>
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportToExcel(filtered, "invoices")}>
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
                title="No invoices match your filters"
                description="Try adjusting your search or status filter."
                className="border-0 py-6"
              />
            }
          />
        </div>
      )}

      <Dialog open={!!viewingInvoice} onOpenChange={(open) => !open && setViewingInvoice(null)}>
        <DialogContent className="sm:max-w-md">
          {viewingInvoice && (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono">{viewingInvoice.invoiceNumber}</DialogTitle>
                <DialogDescription>Issued {formatDate(viewingInvoice.issueDate)}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Billed to</span>
                  <span className="text-sm font-medium">{viewingInvoice.customerName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Due date</span>
                  <span className="text-sm font-medium">{formatDate(viewingInvoice.dueDate)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <StatusBadge status={viewingInvoice.status} />
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-mono">{formatCurrency(viewingInvoice.amount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="font-mono">{formatCurrency(viewingInvoice.tax)}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between font-semibold">
                    <span>Total</span>
                    <span className="font-mono">{formatCurrency(viewingInvoice.total)}</span>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Print
                </Button>
                <Button onClick={() => toast.success("Invoice downloaded")}>Download PDF</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
