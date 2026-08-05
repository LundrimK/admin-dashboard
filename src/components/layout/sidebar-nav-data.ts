import type { LucideIcon } from "lucide-react"
import {
  LayoutDashboard,
  Users,
  UserCog,
  Briefcase,
  Package,
  Tags,
  Warehouse,
  ShoppingCart,
  FileText,
  CreditCard,
  BarChart3,
  PieChart,
  Wallet,
  LifeBuoy,
  Ticket,
  MessageSquare,
  Bell,
  Settings,
  ShieldCheck,
  KeyRound,
  ScrollText,
  Lock,
  HelpCircle,
  Blocks,
  Workflow,
  FileBarChart,
  FlaskConical,
} from "lucide-react"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  badge?: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
      { label: "Reports", href: "/reports", icon: PieChart },
      { label: "Report Builder", href: "/report-builder", icon: FileBarChart, badge: "New" },
    ],
  },
  {
    label: "Automate",
    items: [
      { label: "Automations", href: "/automations", icon: Workflow, badge: "New" },
    ],
  },
  {
    label: "People",
    items: [
      { label: "Users", href: "/users", icon: Users },
      { label: "Customers", href: "/customers", icon: UserCog },
      { label: "Employees", href: "/employees", icon: Briefcase },
    ],
  },
  {
    label: "Catalog",
    items: [
      { label: "Products", href: "/products", icon: Package },
      { label: "Categories", href: "/categories", icon: Tags },
      { label: "Inventory", href: "/inventory", icon: Warehouse },
    ],
  },
  {
    label: "Sales",
    items: [
      { label: "Orders", href: "/orders", icon: ShoppingCart },
      { label: "Invoices", href: "/invoices", icon: FileText },
      { label: "Payments", href: "/payments", icon: CreditCard },
      { label: "Finance", href: "/finance", icon: Wallet },
    ],
  },
  {
    label: "Support",
    items: [
      { label: "Support", href: "/support", icon: LifeBuoy },
      { label: "Tickets", href: "/tickets", icon: Ticket },
      { label: "Messages", href: "/messages", icon: MessageSquare },
      { label: "Notifications", href: "/notifications", icon: Bell },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Role Management", href: "/roles", icon: ShieldCheck },
      { label: "Permissions", href: "/permissions", icon: KeyRound },
      { label: "Audit Logs", href: "/audit-logs", icon: ScrollText },
      { label: "Security", href: "/security", icon: Lock },
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Help Center", href: "/help", icon: HelpCircle },
    ],
  },
  {
    label: "Developer",
    items: [
      { label: "UI Elements", href: "/ui-elements", icon: Blocks },
      { label: "Feature Flags", href: "/feature-flags", icon: FlaskConical },
    ],
  },
]

export const allNavItems: NavItem[] = navGroups.flatMap((g) => g.items)
