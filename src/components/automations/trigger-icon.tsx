import {
  Mail,
  MessageSquare,
  Tag,
  UserPlus,
  ClipboardList,
  Webhook,
  ShoppingCart,
  RefreshCw,
  CreditCard,
  UserCheck,
  PackageX,
  Ticket,
  type LucideIcon,
} from "lucide-react"

import type { Automation } from "@/types"

export const TRIGGER_ICONS: Record<Automation["trigger"], LucideIcon> = {
  order_created: ShoppingCart,
  order_status_changed: RefreshCw,
  payment_failed: CreditCard,
  customer_created: UserCheck,
  product_low_stock: PackageX,
  ticket_created: Ticket,
}

export const ACTION_ICONS: Record<Automation["actions"][number]["type"], LucideIcon> = {
  send_email: Mail,
  send_slack: MessageSquare,
  add_tag: Tag,
  assign_to: UserPlus,
  create_task: ClipboardList,
  webhook: Webhook,
}
