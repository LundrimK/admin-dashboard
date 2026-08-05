import { Outlet, useLocation } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"

import { Sidebar } from "@/components/layout/sidebar"
import { MobileSidebar } from "@/components/layout/mobile-sidebar"
import { Topbar } from "@/components/layout/topbar"
import { Footer } from "@/components/layout/footer"
import { CommandPalette } from "@/components/layout/command-palette"
import { KeyboardShortcutsDialog } from "@/components/layout/keyboard-shortcuts-dialog"
import { OnboardingTour } from "@/components/layout/onboarding-tour"
import { OfflineBanner } from "@/components/layout/offline-banner"
import { ImpersonationBanner } from "@/components/layout/impersonation-banner"
import { ErrorBoundary } from "@/components/common/error-boundary"
import { useUiStore } from "@/store"
import { useFeatureFlag } from "@/store/feature-flags-store"
import { useLiveActivitySimulator } from "@/hooks/use-live-activity-simulator"
import { usePresenceSimulator } from "@/hooks/use-presence-simulator"
import { cn } from "@/lib/utils"

export function DashboardLayout() {
  const { sidebarCollapsed, liveMode } = useUiStore()
  const location = useLocation()
  const liveActivityFlagEnabled = useFeatureFlag("live_activity")
  const liveActive = liveActivityFlagEnabled && liveMode

  useLiveActivitySimulator(liveActive)
  usePresenceSimulator(liveActive)

  return (
    <div className="min-h-svh bg-background">
      <Sidebar />
      <MobileSidebar />
      <CommandPalette />
      <KeyboardShortcutsDialog />
      <OnboardingTour />

      <div
        className={cn(
          "flex min-h-svh flex-col transition-[margin] duration-200",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64"
        )}
      >
        <ImpersonationBanner />
        <OfflineBanner />
        <Topbar />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <ErrorBoundary key={location.pathname}>
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </div>
  )
}
