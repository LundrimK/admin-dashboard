import { lazy, Suspense } from "react"
import { createBrowserRouter } from "react-router-dom"

import { DashboardLayout } from "@/layouts/dashboard-layout"
import { AuthLayout } from "@/layouts/auth-layout"
import { ProtectedRoute } from "./protected-route"
import { GuestRoute } from "./guest-route"
import { PageLoader } from "@/components/common/page-loader"

const LoginPage = lazy(() => import("@/pages/auth/login-page"))
const RegisterPage = lazy(() => import("@/pages/auth/register-page"))
const ForgotPasswordPage = lazy(() => import("@/pages/auth/forgot-password-page"))
const ResetPasswordPage = lazy(() => import("@/pages/auth/reset-password-page"))
const LockScreenPage = lazy(() => import("@/pages/auth/lock-screen-page"))
const NotFoundPage = lazy(() => import("@/pages/errors/not-found-page"))

const DashboardPage = lazy(() => import("@/pages/dashboard/dashboard-page"))
const AutomationsPage = lazy(() => import("@/pages/automations/automations-page"))
const ReportBuilderPage = lazy(() => import("@/pages/report-builder/report-builder-page"))
const FeatureFlagsPage = lazy(() => import("@/pages/feature-flags/feature-flags-page"))
const UsersPage = lazy(() => import("@/pages/users/users-page"))
const CustomersPage = lazy(() => import("@/pages/customers/customers-page"))
const EmployeesPage = lazy(() => import("@/pages/employees/employees-page"))
const ProductsPage = lazy(() => import("@/pages/products/products-page"))
const CategoriesPage = lazy(() => import("@/pages/categories/categories-page"))
const InventoryPage = lazy(() => import("@/pages/inventory/inventory-page"))
const OrdersPage = lazy(() => import("@/pages/orders/orders-page"))
const InvoicesPage = lazy(() => import("@/pages/invoices/invoices-page"))
const PaymentsPage = lazy(() => import("@/pages/payments/payments-page"))
const AnalyticsPage = lazy(() => import("@/pages/analytics/analytics-page"))
const ReportsPage = lazy(() => import("@/pages/reports/reports-page"))
const FinancePage = lazy(() => import("@/pages/finance/finance-page"))
const SupportPage = lazy(() => import("@/pages/support/support-page"))
const TicketsPage = lazy(() => import("@/pages/tickets/tickets-page"))
const MessagesPage = lazy(() => import("@/pages/messages/messages-page"))
const NotificationsPage = lazy(() => import("@/pages/notifications/notifications-page"))
const SettingsPage = lazy(() => import("@/pages/settings/settings-page"))
const ProfilePage = lazy(() => import("@/pages/profile/profile-page"))
const RolesPage = lazy(() => import("@/pages/roles/roles-page"))
const PermissionsPage = lazy(() => import("@/pages/permissions/permissions-page"))
const AuditLogsPage = lazy(() => import("@/pages/audit-logs/audit-logs-page"))
const SecurityPage = lazy(() => import("@/pages/security/security-page"))
const HelpPage = lazy(() => import("@/pages/help/help-page"))
const UiElementsPage = lazy(() => import("@/pages/ui-elements/ui-elements-page"))

/** Wraps a lazy page element in Suspense with a consistent loading fallback. */
function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: withSuspense(<LoginPage />) },
          { path: "/register", element: withSuspense(<RegisterPage />) },
          { path: "/forgot-password", element: withSuspense(<ForgotPasswordPage />) },
          { path: "/reset-password", element: withSuspense(<ResetPasswordPage />) },
        ],
      },
    ],
  },
  {
    path: "/lock",
    element: <AuthLayout />,
    children: [{ index: true, element: withSuspense(<LockScreenPage />) }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: withSuspense(<DashboardPage />) },
          { path: "automations", element: withSuspense(<AutomationsPage />) },
          { path: "report-builder", element: withSuspense(<ReportBuilderPage />) },
          { path: "feature-flags", element: withSuspense(<FeatureFlagsPage />) },
          { path: "users", element: withSuspense(<UsersPage />) },
          { path: "customers", element: withSuspense(<CustomersPage />) },
          { path: "employees", element: withSuspense(<EmployeesPage />) },
          { path: "products", element: withSuspense(<ProductsPage />) },
          { path: "categories", element: withSuspense(<CategoriesPage />) },
          { path: "inventory", element: withSuspense(<InventoryPage />) },
          { path: "orders", element: withSuspense(<OrdersPage />) },
          { path: "invoices", element: withSuspense(<InvoicesPage />) },
          { path: "payments", element: withSuspense(<PaymentsPage />) },
          { path: "analytics", element: withSuspense(<AnalyticsPage />) },
          { path: "reports", element: withSuspense(<ReportsPage />) },
          { path: "finance", element: withSuspense(<FinancePage />) },
          { path: "support", element: withSuspense(<SupportPage />) },
          { path: "tickets", element: withSuspense(<TicketsPage />) },
          { path: "messages", element: withSuspense(<MessagesPage />) },
          { path: "notifications", element: withSuspense(<NotificationsPage />) },
          { path: "settings", element: withSuspense(<SettingsPage />) },
          { path: "profile", element: withSuspense(<ProfilePage />) },
          { path: "roles", element: withSuspense(<RolesPage />) },
          { path: "permissions", element: withSuspense(<PermissionsPage />) },
          { path: "audit-logs", element: withSuspense(<AuditLogsPage />) },
          { path: "security", element: withSuspense(<SecurityPage />) },
          { path: "help", element: withSuspense(<HelpPage />) },
          { path: "ui-elements", element: withSuspense(<UiElementsPage />) },
        ],
      },
    ],
  },
  { path: "*", element: withSuspense(<NotFoundPage />) },
])
