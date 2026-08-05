import { Link } from "react-router-dom"

import type { Order } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { StatusBadge } from "@/components/common/status-badge"
import { formatCurrency, formatRelativeTime, getInitials } from "@/lib/format"

interface RecentOrdersListProps {
  orders: Order[]
  maxItems?: number
}

export function RecentOrdersList({ orders, maxItems = 6 }: RecentOrdersListProps) {
  const recent = orders.slice(0, maxItems)

  return (
    <div className="divide-y divide-border">
      {recent.map((order) => (
        <Link
          key={order.id}
          to="/orders"
          className="focus-ring flex items-center gap-3 py-3 transition-colors first:pt-0 last:pb-0 hover:bg-surface-hover"
        >
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarImage src={order.customerAvatar} alt={order.customerName} />
            <AvatarFallback className="text-xs">{getInitials(order.customerName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium text-foreground">{order.customerName}</p>
              <p className="shrink-0 font-mono text-sm font-medium text-foreground">
                {formatCurrency(order.total)}
              </p>
            </div>
            <div className="mt-0.5 flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {order.orderNumber} &middot; {formatRelativeTime(order.createdAt)}
              </p>
              <StatusBadge status={order.status} className="shrink-0" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
