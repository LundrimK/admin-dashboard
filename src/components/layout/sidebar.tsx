import { NavLink } from "react-router-dom"
import { ChevronsLeft, Zap } from "lucide-react"

import { cn } from "@/lib/utils"
import { useUiStore } from "@/store"
import { useFeatureFlag } from "@/store/feature-flags-store"
import { navGroups } from "./sidebar-nav-data"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore()
  const showBetaBadges = useFeatureFlag("beta_badges")

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border px-4">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Zap className="h-4 w-4" />
        </div>
        {!sidebarCollapsed && (
          <span className="truncate text-sm font-semibold text-foreground">
            Northline
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" data-tour="sidebar-nav">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-5">
            {!sidebarCollapsed && (
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavItemLink item={item} collapsed={sidebarCollapsed} showBadge={showBetaBadges} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={toggleSidebar}
          className="focus-ring flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <ChevronsLeft
            className={cn("h-4 w-4 transition-transform", sidebarCollapsed && "rotate-180")}
          />
          {!sidebarCollapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  )
}

function NavItemLink({
  item,
  collapsed,
  showBadge,
}: {
  item: { label: string; href: string; icon: React.ComponentType<{ className?: string }>; badge?: string }
  collapsed: boolean
  showBadge: boolean
}) {
  const Icon = item.icon

  const link = (
    <NavLink
      to={item.href}
      end={item.href === "/"}
      className={({ isActive }) =>
        cn(
          "focus-ring group relative flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
          isActive
            ? "bg-primary/10 text-primary"
            : "text-sidebar-foreground hover:bg-surface-hover hover:text-foreground"
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r-full bg-primary" />
          )}
          <Icon className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <>
              <span className="truncate">{item.label}</span>
              {item.badge && showBadge && (
                <span className="ml-auto shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary-foreground">
                  {item.badge}
                </span>
              )}
            </>
          )}
        </>
      )}
    </NavLink>
  )

  if (!collapsed) return link

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  )
}
