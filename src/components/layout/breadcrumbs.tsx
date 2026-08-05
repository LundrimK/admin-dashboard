import { Link, useLocation } from "react-router-dom"
import { ChevronRight, Home } from "lucide-react"

import { cn } from "@/lib/utils"
import { toLabel } from "@/lib/format"

export function Breadcrumbs() {
  const location = useLocation()
  const segments = location.pathname.split("/").filter(Boolean)

  if (segments.length === 0) {
    return (
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Home className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">Dashboard</span>
      </div>
    )
  }

  let cumulativePath = ""

  return (
    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link to="/" className="focus-ring flex items-center rounded transition-colors hover:text-foreground">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.map((segment, i) => {
        cumulativePath += `/${segment}`
        const isLast = i === segments.length - 1
        const label = toLabel(segment)

        return (
          <span key={cumulativePath} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            {isLast ? (
              <span className="font-medium text-foreground">{label}</span>
            ) : (
              <Link
                to={cumulativePath}
                className={cn("focus-ring rounded transition-colors hover:text-foreground")}
              >
                {label}
              </Link>
            )}
          </span>
        )
      })}
    </div>
  )
}
