import { useEffect, useState } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useOnboardingStore } from "@/store"

interface TourStep {
  target: string
  title: string
  description: string
  placement: "bottom" | "right" | "top"
}

const STEPS: TourStep[] = [
  {
    target: '[data-tour="sidebar-nav"]',
    title: "Navigate anywhere",
    description: "Everything in the app is organized here, grouped by area \u2014 Overview, Automate, People, Catalog, Sales, and more.",
    placement: "right",
  },
  {
    target: '[data-tour="search-trigger"]',
    title: "Search everything, instantly",
    description: "Press \u2318K anytime to search across customers, orders, products, and tickets \u2014 or run quick actions like switching themes.",
    placement: "bottom",
  },
  {
    target: '[data-tour="live-toggle"]',
    title: "This dashboard feels alive",
    description: "Live mode simulates real activity \u2014 new orders, low stock alerts, and more \u2014 arriving in your notifications in real time.",
    placement: "bottom",
  },
  {
    target: '[data-tour="notification-bell"]',
    title: "Stay on top of everything",
    description: "Notifications collect here as they come in. Click any one to mark it read, or view them all on the Notifications page.",
    placement: "bottom",
  },
]

export function OnboardingTour() {
  const { hasCompletedTour, completeTour } = useOnboardingStore()
  const [stepIndex, setStepIndex] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (hasCompletedTour) return
    // Give the layout a moment to fully mount before starting.
    const timer = setTimeout(() => setVisible(true), 800)
    return () => clearTimeout(timer)
  }, [hasCompletedTour])

  useEffect(() => {
    if (!visible) return
    const step = STEPS[stepIndex]
    const el = document.querySelector(step.target)
    if (el) {
      setRect(el.getBoundingClientRect())
      el.scrollIntoView({ block: "nearest", behavior: "smooth" })
    } else {
      setRect(null)
    }
  }, [visible, stepIndex])

  if (hasCompletedTour || !visible) return null

  const step = STEPS[stepIndex]
  const isLast = stepIndex === STEPS.length - 1

  function next() {
    if (isLast) {
      completeTour()
      setVisible(false)
    } else {
      setStepIndex((i) => i + 1)
    }
  }

  function skip() {
    completeTour()
    setVisible(false)
  }

  const popoverStyle: React.CSSProperties = rect
    ? step.placement === "right"
      ? { top: rect.top, left: rect.right + 12 }
      : step.placement === "bottom"
      ? { top: rect.bottom + 12, left: Math.max(12, rect.left - 100) }
      : { top: Math.max(12, rect.top - 12), left: rect.left }
    : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }

  return (
    <div className="fixed inset-0 z-[200]">
      {/* Dim overlay with a cut-out spotlight around the target element */}
      <svg className="absolute inset-0 h-full w-full" style={{ pointerEvents: "none" }}>
        <defs>
          <mask id="tour-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {rect && (
              <rect
                x={rect.left - 6}
                y={rect.top - 6}
                width={rect.width + 12}
                height={rect.height + 12}
                rx={10}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill="black" fillOpacity="0.55" mask="url(#tour-mask)" />
      </svg>

      {rect && (
        <div
          className="pointer-events-none absolute rounded-lg ring-2 ring-primary transition-all duration-300"
          style={{
            top: rect.top - 6,
            left: rect.left - 6,
            width: rect.width + 12,
            height: rect.height + 12,
          }}
        />
      )}

      <div
        className="absolute w-72 animate-scale-in rounded-lg border border-border bg-popover p-4 shadow-2xl"
        style={popoverStyle}
      >
        <button
          onClick={skip}
          className="focus-ring absolute right-2 top-2 rounded-sm text-muted-foreground hover:text-foreground"
          aria-label="Skip tour"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <p className="pr-4 text-sm font-semibold text-foreground">{step.title}</p>
        <p className="mt-1.5 text-sm text-muted-foreground">{step.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {stepIndex + 1} of {STEPS.length}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={skip}>
              Skip
            </Button>
            <Button size="sm" onClick={next}>
              {isLast ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
