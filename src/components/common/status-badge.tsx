import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { toLabel } from "@/lib/format"

type BadgeVariant = "default" | "secondary" | "destructive" | "success" | "warning" | "outline"

const STATUS_VARIANT_MAP: Record<string, BadgeVariant> = {
  active: "success",
  in_stock: "success",
  delivered: "success",
  paid: "success",
  completed: "success",
  resolved: "success",
  success: "success",
  closed: "secondary",

  pending: "warning",
  processing: "warning",
  low_stock: "warning",
  sent: "warning",
  in_progress: "warning",
  draft: "outline",

  inactive: "secondary",
  suspended: "destructive",
  out_of_stock: "destructive",
  cancelled: "destructive",
  refunded: "secondary",
  overdue: "destructive",
  failed: "destructive",
  failure: "destructive",
  discontinued: "destructive",
  unpaid: "destructive",

  open: "default",
  shipped: "default",
  partial: "warning",
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = STATUS_VARIANT_MAP[status] ?? "outline"
  return (
    <Badge variant={variant} className={cn("capitalize", className)}>
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          variant === "success" && "bg-success",
          variant === "warning" && "bg-warning",
          variant === "destructive" && "bg-destructive",
          variant === "default" && "bg-primary",
          variant === "secondary" && "bg-muted-foreground",
          variant === "outline" && "bg-muted-foreground"
        )}
      />
      {toLabel(status)}
    </Badge>
  )
}
