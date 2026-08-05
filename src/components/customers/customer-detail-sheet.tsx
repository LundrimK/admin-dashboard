import { Link } from "react-router-dom"
import { Mail, MapPin, Phone, ShoppingBag, Wallet } from "lucide-react"

import type { Customer } from "@/types"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CommentThread } from "@/components/common/comment-thread"
import { ActivityCursorStrip } from "@/components/common/activity-cursor-strip"
import { CustomerTimeline } from "./customer-timeline"
import { formatCurrency, formatDate, getInitials } from "@/lib/format"

interface CustomerDetailSheetProps {
  customer: Customer | null
  onOpenChange: (open: boolean) => void
}

export function CustomerDetailSheet({ customer, onOpenChange }: CustomerDetailSheetProps) {
  return (
    <Sheet open={!!customer} onOpenChange={(open) => !open && onOpenChange(false)}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {customer && (
          <>
            <SheetHeader>
              <SheetTitle className="sr-only">{customer.name}</SheetTitle>
              <SheetDescription className="sr-only">Customer details for {customer.name}</SheetDescription>
            </SheetHeader>

            <ActivityCursorStrip resourceType="customer" resourceId={customer.id} />

            <div className="space-y-6 py-2">
              {/* Profile summary */}
              <div className="flex items-start gap-3">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={customer.avatar} alt={customer.name} />
                  <AvatarFallback className="text-lg">{getInitials(customer.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-foreground">{customer.name}</p>
                  {customer.company && <p className="text-sm text-muted-foreground">{customer.company}</p>}
                  <Badge variant={customer.status === "active" ? "success" : "outline"} className="mt-1.5 capitalize">
                    {customer.status}
                  </Badge>
                </div>
              </div>

              {/* Contact info */}
              <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
                <p className="flex items-center gap-2 text-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  {customer.email}
                </p>
                <p className="flex items-center gap-2 text-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  {customer.phone}
                </p>
                <p className="flex items-start gap-2 text-foreground">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span>
                    {customer.address.street}
                    <br />
                    {customer.address.city}
                    {customer.address.state && `, ${customer.address.state}`} {customer.address.zip}
                    <br />
                    {customer.address.country}
                  </span>
                </p>
              </div>

              {/* Lifetime stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Total orders
                  </p>
                  <p className="mt-1 font-mono text-xl font-semibold text-foreground">{customer.totalOrders}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Wallet className="h-3.5 w-3.5" />
                    Lifetime spend
                  </p>
                  <p className="mt-1 font-mono text-xl font-semibold text-foreground">
                    {formatCurrency(customer.totalSpent)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Customer since {formatDate(customer.joinedAt)} &middot;{" "}
                <Link to="/orders" className="text-primary hover:underline">
                  View order history
                </Link>
              </p>

              <Tabs defaultValue="timeline">
                <TabsList>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                  <TabsTrigger value="comments">Comments</TabsTrigger>
                </TabsList>
                <TabsContent value="timeline">
                  <CustomerTimeline customer={customer} />
                </TabsContent>
                <TabsContent value="comments">
                  <CommentThread resourceType="customer" resourceId={customer.id} />
                </TabsContent>
              </Tabs>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
