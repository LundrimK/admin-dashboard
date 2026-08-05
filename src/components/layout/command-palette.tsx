import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Command } from "cmdk"
import { Search, ArrowRight, Calculator, Copy } from "lucide-react"
import { toast } from "sonner"

import { useUiStore, useThemeStore, useAuthStore, useAchievementStore } from "@/store"
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut"
import { useDebounce } from "@/hooks/use-debounce"
import { allNavItems } from "./sidebar-nav-data"
import { commandActions } from "@/lib/command-actions"
import { searchAllData } from "@/lib/global-search"
import { tryQuickCalc } from "@/lib/quick-calc"
import { cn } from "@/lib/utils"

const GROUP_HEADING_CLASS =
  "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground/70"

const ITEM_CLASS = cn(
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-sm text-foreground transition-colors",
  "data-[selected=true]:bg-accent"
)

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useUiStore()
  const { setTheme } = useThemeStore()
  const { logout, lock } = useAuthStore()
  const { unlock, trackCommandPaletteOpen } = useAchievementStore()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 120)

  useKeyboardShortcut(
    { key: "k", metaKey: true },
    () => {
      setCommandPaletteOpen(true)
      trackCommandPaletteOpen()
    },
    [setCommandPaletteOpen, trackCommandPaletteOpen]
  )

  useEffect(() => {
    if (!commandPaletteOpen) setSearch("")
  }, [commandPaletteOpen])

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setCommandPaletteOpen(false)
    }
    if (commandPaletteOpen) window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [commandPaletteOpen, setCommandPaletteOpen])

  const dataResults = useMemo(() => searchAllData(debouncedSearch), [debouncedSearch])
  const quickCalcResult = useMemo(() => tryQuickCalc(search), [search])

  useEffect(() => {
    if (dataResults.length > 0) unlock("first_search")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataResults.length])

  if (!commandPaletteOpen) return null

  function go(href: string) {
    navigate(href)
    setCommandPaletteOpen(false)
  }

  function copyCalcResult(output: string) {
    navigator.clipboard.writeText(output).then(
      () => toast.success(`Copied "${output}"`),
      () => toast.error("Couldn't copy to clipboard")
    )
    setCommandPaletteOpen(false)
  }

  function runAction(id: string) {
    setCommandPaletteOpen(false)
    switch (id) {
      case "theme-light":
        setTheme("light")
        toast.success("Switched to light theme")
        break
      case "theme-dark":
        setTheme("dark")
        toast.success("Switched to dark theme")
        break
      case "theme-system":
        setTheme("system")
        toast.success("Using system theme")
        break
      case "new-order":
        navigate("/orders")
        toast.info("Head to Orders to create a new order")
        break
      case "new-automation":
        navigate("/automations")
        break
      case "lock-screen":
        lock()
        navigate("/lock")
        break
      case "log-out":
        logout()
        navigate("/login")
        break
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-4 pt-[15vh] backdrop-blur-[2px] animate-fade-in"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-lg animate-scale-in overflow-hidden rounded-lg border border-border bg-popover shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command shouldFilter={false} className="flex flex-col">
          <div className="flex items-center gap-2.5 border-b border-border px-4">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Command.Input
              autoFocus
              value={search}
              onValueChange={setSearch}
              placeholder="Search pages, customers, orders, actions..."
              className="focus-ring h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <kbd className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:block">
              ESC
            </kbd>
          </div>
          <Command.List className="max-h-96 overflow-y-auto p-2">
            <Command.Empty className="py-10 text-center text-sm text-muted-foreground">
              No results found for "{search}"
            </Command.Empty>

            {quickCalcResult && (
              <Command.Group heading="Calculator" className={GROUP_HEADING_CLASS}>
                <Command.Item
                  value={`calc-${quickCalcResult.input}-${quickCalcResult.output}`}
                  onSelect={() => copyCalcResult(quickCalcResult.output)}
                  className={cn(ITEM_CLASS, "border border-primary/20 bg-primary/5")}
                >
                  <Calculator className="h-4 w-4 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-muted-foreground">{quickCalcResult.input} = </span>
                    <span className="font-mono font-semibold text-foreground">{quickCalcResult.output}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                    <Copy className="h-3 w-3" />
                    Copy
                  </span>
                </Command.Item>
                {quickCalcResult.kind === "conversion" && (
                  <p className="px-2 pt-1 text-[11px] text-muted-foreground">
                    Uses illustrative fixed rates, not live exchange rates.
                  </p>
                )}
              </Command.Group>
            )}

            {dataResults.length > 0 && (
              <Command.Group heading="Data" className={GROUP_HEADING_CLASS}>
                {dataResults.map((result) => {
                  const Icon = result.icon
                  return (
                    <Command.Item
                      key={`${result.category}-${result.id}`}
                      value={`data-${result.id}-${result.title}`}
                      onSelect={() => go(result.href)}
                      className={ITEM_CLASS}
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">
                        {result.title}
                        <span className="ml-1.5 text-xs text-muted-foreground">{result.subtitle}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
                    </Command.Item>
                  )
                })}
              </Command.Group>
            )}

            {!search && (
              <Command.Group heading="Pages" className={GROUP_HEADING_CLASS}>
                {allNavItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Command.Item
                      key={item.href}
                      value={`page-${item.label}`}
                      onSelect={() => go(item.href)}
                      className={ITEM_CLASS}
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1">{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                    </Command.Item>
                  )
                })}
              </Command.Group>
            )}

            {search && (
              <Command.Group heading="Pages" className={GROUP_HEADING_CLASS}>
                {allNavItems
                  .filter((item) => item.label.toLowerCase().includes(search.toLowerCase()))
                  .map((item) => {
                    const Icon = item.icon
                    return (
                      <Command.Item
                        key={item.href}
                        value={`page-${item.label}`}
                        onSelect={() => go(item.href)}
                        className={ITEM_CLASS}
                      >
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="flex-1">{item.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                      </Command.Item>
                    )
                  })}
              </Command.Group>
            )}

            <Command.Group heading="Quick actions" className={GROUP_HEADING_CLASS}>
              {commandActions
                .filter((a) => !search || a.label.toLowerCase().includes(search.toLowerCase()) || (a.keywords ?? "").includes(search.toLowerCase()))
                .map((action) => {
                  const Icon = action.icon
                  return (
                    <Command.Item
                      key={action.id}
                      value={`action-${action.id}-${action.label}-${action.keywords ?? ""}`}
                      onSelect={() => runAction(action.id)}
                      className={ITEM_CLASS}
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1">{action.label}</span>
                    </Command.Item>
                  )
                })}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  )
}
