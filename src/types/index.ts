// ============================================================
// Shared / Common
// ============================================================

export type Status = "active" | "inactive" | "pending" | "suspended"

export type Priority = "low" | "medium" | "high" | "urgent"

export interface PaginationState {
  pageIndex: number
  pageSize: number
}

export interface SortState {
  id: string
  desc: boolean
}

export interface Address {
  street: string
  city: string
  state: string
  zip: string
  country: string
}

export interface ActivityItem {
  id: string
  actor: string
  actorAvatar?: string
  action: string
  target?: string
  timestamp: string
  type: "create" | "update" | "delete" | "login" | "comment" | "system"
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  timestamp: string
  read: boolean
  type: "info" | "success" | "warning" | "error"
  link?: string
}

// ============================================================
// Auth / User
// ============================================================

export type UserRole = "admin" | "manager" | "editor" | "viewer"

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar?: string
  role: UserRole
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: UserRole
  status: Status
  phone: string
  location: string
  department: string
  joinedAt: string
  lastActive: string
}

// ============================================================
// Customers / Employees
// ============================================================

export interface Customer {
  id: string
  name: string
  email: string
  avatar?: string
  phone: string
  company?: string
  status: Status
  totalOrders: number
  totalSpent: number
  address: Address
  joinedAt: string
}

export interface Employee {
  id: string
  name: string
  email: string
  avatar?: string
  role: string
  department: string
  status: Status
  salary: number
  hireDate: string
  manager?: string
}

// ============================================================
// Products / Categories / Inventory
// ============================================================

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  productCount: number
  image?: string
}

export interface Product {
  id: string
  name: string
  sku: string
  category: string
  price: number
  cost: number
  stock: number
  status: "in_stock" | "low_stock" | "out_of_stock" | "discontinued"
  image?: string
  description: string
  rating: number
  sales: number
  createdAt: string
}

export interface InventoryItem {
  id: string
  productId: string
  productName: string
  sku: string
  warehouse: string
  quantity: number
  reorderLevel: number
  lastRestocked: string
}

// ============================================================
// Orders / Invoices / Payments
// ============================================================

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerAvatar?: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  paymentStatus: "paid" | "unpaid" | "refunded" | "partial"
  createdAt: string
  shippingAddress: Address
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled"

export interface Invoice {
  id: string
  invoiceNumber: string
  customerId: string
  customerName: string
  amount: number
  tax: number
  total: number
  status: InvoiceStatus
  issueDate: string
  dueDate: string
}

export interface Payment {
  id: string
  transactionId: string
  customerName: string
  amount: number
  method: "credit_card" | "paypal" | "bank_transfer" | "cash"
  status: "completed" | "pending" | "failed" | "refunded"
  date: string
}

// ============================================================
// Support / Tickets / Messages
// ============================================================

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed"

export interface Ticket {
  id: string
  subject: string
  customerName: string
  customerAvatar?: string
  status: TicketStatus
  priority: Priority
  assignedTo?: string
  createdAt: string
  updatedAt: string
  messageCount: number
}

export interface Message {
  id: string
  senderId: string
  senderName: string
  senderAvatar?: string
  content: string
  timestamp: string
  read: boolean
}

export interface Conversation {
  id: string
  participantName: string
  participantAvatar?: string
  lastMessage: string
  lastMessageAt: string
  unreadCount: number
  messages: Message[]
}

// ============================================================
// Finance / Analytics
// ============================================================

export interface RevenueDataPoint {
  date: string
  revenue: number
  expenses: number
  profit: number
}

export interface KpiStat {
  label: string
  value: string | number
  change: number
  trend: "up" | "down" | "neutral"
  icon?: string
}

export interface Transaction {
  id: string
  description: string
  category: string
  amount: number
  type: "income" | "expense"
  date: string
  account: string
}

// ============================================================
// Roles / Permissions / Audit
// ============================================================

export interface Permission {
  id: string
  key: string
  label: string
  description: string
  group: string
}

export interface Role {
  id: string
  name: string
  description: string
  userCount: number
  permissions: string[]
  isSystem: boolean
}

export interface AuditLogEntry {
  id: string
  actor: string
  actorAvatar?: string
  action: string
  resource: string
  resourceId: string
  ipAddress: string
  timestamp: string
  status: "success" | "failure"
}

// ============================================================
// Report Builder
// ============================================================

export type ReportBlockType = "heading" | "text" | "kpi_summary" | "revenue_chart" | "category_chart" | "orders_table" | "divider"

export interface ReportBlock {
  id: string
  type: ReportBlockType
  /** Block-specific configuration (e.g. heading text, which KPIs to show). */
  config: Record<string, string>
}

export interface Report {
  id: string
  name: string
  blocks: ReportBlock[]
  createdAt: string
  updatedAt: string
}

// ============================================================
// Advanced Query Builder
// ============================================================

export type QueryFieldType = "text" | "number" | "date" | "select"

export interface QueryFieldDef {
  key: string
  label: string
  type: QueryFieldType
  /** Required for type "select" — the available values to filter by. */
  options?: { value: string; label: string }[]
}

export type QueryOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "not_contains"
  | "greater_than"
  | "less_than"
  | "is_empty"
  | "is_not_empty"

export interface QueryCondition {
  id: string
  field: string
  operator: QueryOperator
  value: string
}

export type QueryGroupLogic = "and" | "or"

export interface QueryGroup {
  id: string
  logic: QueryGroupLogic
  conditions: QueryCondition[]
}

// ============================================================
// CSV Import
// ============================================================

export interface ImportFieldDef {
  key: string
  label: string
  required: boolean
  /** Simple validation; returns an error message, or null if valid. */
  validate?: (value: string) => string | null
}

// ============================================================
// Saved Views
// ============================================================

export interface SavedViewFilters {
  search: string
  filters: Record<string, string>
  sorting: { id: string; desc: boolean }[]
  advancedQuery?: QueryGroup
}

export interface SavedView extends SavedViewFilters {
  id: string
  pageKey: string
  name: string
  createdAt: string
}

// ============================================================
// Activity Cursors
// ============================================================

export interface RecordTouch {
  id: string
  resourceType: CommentableResourceType
  resourceId: string
  actorId: string
  actorName: string
  actorAvatar?: string
  action: string
  timestamp: string
}

// ============================================================
// Comments & Mentions
// ============================================================

export type CommentableResourceType = "order" | "ticket" | "customer"

export interface Comment {
  id: string
  resourceType: CommentableResourceType
  resourceId: string
  authorId: string
  authorName: string
  authorAvatar?: string
  body: string
  mentionedUserIds: string[]
  createdAt: string
}

// ============================================================
// Dashboard Widgets
// ============================================================

export type DashboardWidgetId =
  | "insights"
  | "revenue-chart"
  | "category-chart"
  | "recent-orders"
  | "activity-feed"
  | "top-products"

export interface DashboardWidgetConfig {
  id: DashboardWidgetId
  visible: boolean
}

// ============================================================
// Automations
// ============================================================

export type AutomationTriggerType =
  | "order_created"
  | "order_status_changed"
  | "payment_failed"
  | "customer_created"
  | "product_low_stock"
  | "ticket_created"

export type AutomationFieldPath =
  | "order.total"
  | "order.status"
  | "order.itemCount"
  | "customer.totalSpent"
  | "customer.totalOrders"
  | "product.stock"
  | "ticket.priority"

export type AutomationOperator =
  | "equals"
  | "not_equals"
  | "greater_than"
  | "less_than"
  | "contains"

export interface AutomationCondition {
  id: string
  field: AutomationFieldPath
  operator: AutomationOperator
  value: string
}

export type AutomationActionType =
  | "send_email"
  | "send_slack"
  | "add_tag"
  | "assign_to"
  | "create_task"
  | "webhook"

export interface AutomationAction {
  id: string
  type: AutomationActionType
  config: Record<string, string>
}

export interface Automation {
  id: string
  name: string
  description: string
  enabled: boolean
  trigger: AutomationTriggerType
  conditions: AutomationCondition[]
  conditionLogic: "all" | "any"
  actions: AutomationAction[]
  createdAt: string
  lastRunAt: string | null
  runCount: number
}

export interface AutomationRunLogEntry {
  id: string
  automationId: string
  automationName: string
  timestamp: string
  matchedRecordId: string
  matchedRecordLabel: string
  conditionsMet: boolean
  actionsExecuted: string[]
}

// ============================================================
// Help Center
// ============================================================

export interface HelpArticle {
  id: string
  title: string
  category: string
  excerpt: string
  content: string
  views: number
  helpful: number
}
