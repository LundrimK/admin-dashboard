import { Outlet } from "react-router-dom"
import { Zap } from "lucide-react"

export function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col justify-between p-8 sm:p-10">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Zap className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold">Northline</span>
        </div>

        <div className="mx-auto w-full max-w-sm">
          <Outlet />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Northline, Inc.
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-secondary lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.18),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,hsl(var(--primary)/0.12),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-center px-16">
          <blockquote className="max-w-md space-y-4">
            <p className="text-2xl font-medium leading-relaxed text-foreground">
              "Northline gave our team a single, dependable view into every
              order, customer, and dollar &mdash; without the spreadsheet
              chaos."
            </p>
            <footer className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Jordan Lee</span>
              {" — "}Head of Operations
            </footer>
          </blockquote>
        </div>
      </div>
    </div>
  )
}
