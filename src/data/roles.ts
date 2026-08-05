import type { Permission, Role, AuditLogEntry, HelpArticle } from "@/types"
import { resetSeed, randInt, pick, randomDate, randomId, randomName } from "./mock-data"

export const permissions: Permission[] = [
  { id: "PERM-001", key: "users.view", label: "View users", description: "Can view the users list and profiles.", group: "Users" },
  { id: "PERM-002", key: "users.create", label: "Create users", description: "Can invite and create new users.", group: "Users" },
  { id: "PERM-003", key: "users.edit", label: "Edit users", description: "Can edit user details and roles.", group: "Users" },
  { id: "PERM-004", key: "users.delete", label: "Delete users", description: "Can remove users from the system.", group: "Users" },
  { id: "PERM-005", key: "products.view", label: "View products", description: "Can view product catalog.", group: "Products" },
  { id: "PERM-006", key: "products.manage", label: "Manage products", description: "Can create, edit, and delete products.", group: "Products" },
  { id: "PERM-007", key: "orders.view", label: "View orders", description: "Can view customer orders.", group: "Orders" },
  { id: "PERM-008", key: "orders.manage", label: "Manage orders", description: "Can update order status and details.", group: "Orders" },
  { id: "PERM-009", key: "finance.view", label: "View finance", description: "Can view revenue and financial reports.", group: "Finance" },
  { id: "PERM-010", key: "finance.manage", label: "Manage finance", description: "Can manage invoices and payments.", group: "Finance" },
  { id: "PERM-011", key: "settings.manage", label: "Manage settings", description: "Can change organization settings.", group: "Settings" },
  { id: "PERM-012", key: "roles.manage", label: "Manage roles", description: "Can create and edit roles and permissions.", group: "Settings" },
]

export const roles: Role[] = [
  {
    id: "ROLE-001",
    name: "Admin",
    description: "Full access to all resources and settings.",
    userCount: 4,
    permissions: permissions.map((p) => p.key),
    isSystem: true,
  },
  {
    id: "ROLE-002",
    name: "Manager",
    description: "Can manage day-to-day operations across most areas.",
    userCount: 11,
    permissions: permissions.filter((p) => !p.key.includes("delete") && !p.key.includes("roles")).map((p) => p.key),
    isSystem: true,
  },
  {
    id: "ROLE-003",
    name: "Editor",
    description: "Can view and edit products, orders, and content.",
    userCount: 18,
    permissions: ["users.view", "products.view", "products.manage", "orders.view", "orders.manage"],
    isSystem: false,
  },
  {
    id: "ROLE-004",
    name: "Viewer",
    description: "Read-only access across the dashboard.",
    userCount: 27,
    permissions: permissions.filter((p) => p.key.endsWith(".view")).map((p) => p.key),
    isSystem: false,
  },
]

const AUDIT_ACTIONS = [
  { action: "Updated", resource: "Product" },
  { action: "Created", resource: "Order" },
  { action: "Deleted", resource: "Customer" },
  { action: "Logged in", resource: "Session" },
  { action: "Changed permissions for", resource: "Role" },
  { action: "Exported", resource: "Report" },
  { action: "Refunded", resource: "Payment" },
  { action: "Updated", resource: "Settings" },
  { action: "Invited", resource: "User" },
  { action: "Disabled", resource: "User" },
]

export function generateAuditLogs(count = 80): AuditLogEntry[] {
  resetSeed(1717)
  return Array.from({ length: count }, (_, i) => {
    const name = randomName()
    const { action, resource } = pick(AUDIT_ACTIONS)
    return {
      id: randomId("LOG", i + 1),
      actor: name,
      actorAvatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      action,
      resource,
      resourceId: randomId(resource.slice(0, 3).toUpperCase(), randInt(1, 999)),
      ipAddress: `${randInt(10, 250)}.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(0, 255)}`,
      timestamp: randomDate(90, 0),
      status: (randInt(0, 100) < 92 ? "success" : "failure") as "success" | "failure",
    }
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export const helpArticles: HelpArticle[] = [
  {
    id: "HELP-001",
    title: "Getting started with your dashboard",
    category: "Basics",
    excerpt: "Learn the layout and core navigation of your admin dashboard.",
    content: "This guide walks through the sidebar, top navigation, and the main sections available to you as an administrator.",
    views: 3420,
    helpful: 312,
  },
  {
    id: "HELP-002",
    title: "Managing user roles and permissions",
    category: "Users & Roles",
    excerpt: "Understand how roles and permissions control access across the app.",
    content: "Roles group together a set of permissions. Assign roles to users to control what they can see and do.",
    views: 2190,
    helpful: 201,
  },
  {
    id: "HELP-003",
    title: "Creating and tracking orders",
    category: "Orders",
    excerpt: "A walkthrough of the order lifecycle from creation to delivery.",
    content: "Orders move through pending, processing, shipped, and delivered states. Learn how to update status and notify customers.",
    views: 1876,
    helpful: 154,
  },
  {
    id: "HELP-004",
    title: "Exporting reports to CSV and Excel",
    category: "Reports",
    excerpt: "Export any table view for offline analysis or sharing.",
    content: "Use the export button on any data table to download the current view as CSV or Excel.",
    views: 1502,
    helpful: 133,
  },
  {
    id: "HELP-005",
    title: "Setting up two-factor authentication",
    category: "Security",
    excerpt: "Add an extra layer of security to your account.",
    content: "Enable 2FA from your security settings to require a verification code at login.",
    views: 2740,
    helpful: 268,
  },
  {
    id: "HELP-006",
    title: "Understanding your revenue dashboard",
    category: "Finance",
    excerpt: "Learn what each chart and metric on the finance page means.",
    content: "Revenue, expenses, and profit are tracked over time. Use the date filters to zoom into specific periods.",
    views: 1980,
    helpful: 176,
  },
]

export const auditLogs = generateAuditLogs()
