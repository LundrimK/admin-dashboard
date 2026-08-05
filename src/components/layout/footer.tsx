export function Footer() {
  return (
    <footer className="flex flex-col items-center justify-between gap-2 border-t border-border px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
      <p>&copy; {new Date().getFullYear()} Northline, Inc. All rights reserved.</p>
      <div className="flex items-center gap-4">
        <a href="#" className="focus-ring rounded transition-colors hover:text-foreground">
          Privacy Policy
        </a>
        <a href="#" className="focus-ring rounded transition-colors hover:text-foreground">
          Terms of Service
        </a>
        <span>v1.0.0</span>
      </div>
    </footer>
  )
}
