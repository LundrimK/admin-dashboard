import { Package, MapPin, CreditCard, Truck } from "lucide-react"

import type { Order, OrderStatus } from "@/types"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { StatusBadge } from "@/components/common/status-badge"
import { CommentThread } from "@/components/common/comment-thread"
import { ActivityCursorStrip } from "@/components/common/activity-cursor-strip"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatCurrency, formatDateTime, getInitials } from "@/lib/format"

const STATUS_STEPS: OrderStatus[] = ["pending", "processing", "shipped", "delivered"]

interface OrderDetailSheetProps {
  order: Order | null
  onOpenChange: (open: boolean) => void
  onStatusChange: (orderId: string, status: OrderStatus) => void
}

export function OrderDetailSheet({ order, onOpenChange, onStatusChange }: OrderDetailSheetProps) {
  return (
    <Sheet open={!!order} onOpenChange={(open) => !open && onOpenChange(false)}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {order && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2 font-mono">{order.orderNumber}</SheetTitle>
              <SheetDescription>Placed on {formatDateTime(order.createdAt)}</SheetDescription>
            </SheetHeader>

            <div className="border-b border-border pb-3">
              <ActivityCursorStrip resourceType="order" resourceId={order.id} />
            </div>

            <div className="space-y-6 py-4">
              {/* Customer */}
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={order.customerAvatar} alt={order.customerName} />
                  <AvatarFallback>{getInitials(order.customerName)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground">Customer ID: {order.customerId}</p>
                </div>
              </div>

              {/* Status progression */}
              {order.status !== "cancelled" && order.status !== "refunded" ? (
                <div className="rounded-lg border border-border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-sm font-medium">
                      <Truck className="h-4 w-4" />
                      Order status
                    </p>
                    <Select
                      value={order.status}
                      onValueChange={(v) => onStatusChange(order.id, v as OrderStatus)}
                    >
                      <SelectTrigger className="h-7 w-32 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_STEPS.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs capitalize">
                            {s}
                          </SelectItem>
                        ))}
                        <SelectItem value="cancelled" className="text-xs capitalize">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center">
                    {STATUS_STEPS.map((step, i) => {
                      const currentIndex = STATUS_STEPS.indexOf(order.status)
                      const isComplete = i <= currentIndex
                      return (
                        <div key={step} className="flex flex-1 items-center last:flex-none">
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={
                                isComplete
                                  ? "flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                  : "flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-muted-foreground"
                              }
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            </span>
                            <span className="text-[10px] capitalize text-muted-foreground">{step}</span>
                          </div>
                          {i < STATUS_STEPS.length - 1 && (
                            <span
                              className={
                                isComplete && i < currentIndex
                                  ? "mx-1 h-0.5 flex-1 bg-primary"
                                  : "mx-1 h-0.5 flex-1 bg-secondary"
                              }
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <span className="text-sm font-medium">Order status</span>
                  <StatusBadge status={order.status} />
                </div>
              )}

              {/* Line items */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                  <Package className="h-4 w-4" />
                  Items ({order.items.length})
                </p>
                <div className="space-y-2 rounded-lg border border-border p-3">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div>
                        <p className="text-foreground">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
                      </div>
                      <span className="font-mono">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span>Total</span>
                    <span className="font-mono">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>

              {/* Shipping */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                  <MapPin className="h-4 w-4" />
                  Shipping address
                </p>
                <p className="text-sm text-muted-foreground">
                  {order.shippingAddress.street}
                  <br />
                  {order.shippingAddress.city}
                  {order.shippingAddress.state && `, ${order.shippingAddress.state}`} {order.shippingAddress.zip}
                  <br />
                  {order.shippingAddress.country}
                </p>
              </div>

              {/* Payment */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                  <CreditCard className="h-4 w-4" />
                  Payment
                </p>
                <div className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>

              <Separator />

              <CommentThread resourceType="order" resourceId={order.id} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
