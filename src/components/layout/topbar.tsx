import { Menu, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useUiStore } from "@/store"
import { Breadcrumbs } from "./breadcrumbs"
import { ThemeToggle } from "./theme-toggle"
import { NotificationCenter } from "./notification-center"
import { UserMenu } from "./user-menu"
import { LiveModeToggle } from "./live-mode-toggle"
import { InstallAppButton } from "./install-app-button"
import { PresenceIndicator } from "./presence-indicator"

export function Topbar() {
  const { setMobileMenuOpen, setCommandPaletteOpen } = useUiStore()

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={() => setMobileMenuOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="hidden items-center gap-3 md:flex">
        <Breadcrumbs />
        <PresenceIndicator />
      </div>

      <button
        onClick={() => setCommandPaletteOpen(true)}
        data-tour="search-trigger"
        className="focus-ring ml-0 flex h-8 flex-1 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-muted-foreground transition-colors hover:bg-surface-hover md:ml-4 md:max-w-72"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Search...</span>
        <kbd className="ml-auto hidden items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium sm:flex">
          <span>&#8984;</span>K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <InstallAppButton />
        <LiveModeToggle />
        <ThemeToggle />
        <NotificationCenter />
        <div className="mx-1 h-5 w-px bg-border" />
        <UserMenu />
      </div>
    </header>
  )
}
