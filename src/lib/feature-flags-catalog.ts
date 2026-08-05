import type { LucideIcon } from "lucide-react"
import {
  Rows3,
  Sparkles,
  Radio,
  PanelLeftClose,
  Palette,
} from "lucide-react"

export type FeatureFlagId =
  | "compact_tables"
  | "live_activity"
  | "beta_badges"
  | "auto_collapse_sidebar"
  | "accent_glow"

export interface FeatureFlagDef {
  id: FeatureFlagId
  label: string
  description: string
  icon: LucideIcon
  defaultEnabled: boolean
  experimental?: boolean
}

export const FEATURE_FLAG_CATALOG: FeatureFlagDef[] = [
  {
    id: "compact_tables",
    label: "Compact table density",
    description: "Reduces row height and padding across all data tables to fit more rows on screen.",
    icon: Rows3,
    defaultEnabled: false,
  },
  {
    id: "live_activity",
    label: "Live activity simulation",
    description: "Periodically injects simulated events (orders, tickets, presence) so the dashboard feels active.",
    icon: Radio,
    defaultEnabled: true,
  },
  {
    id: "beta_badges",
    label: "Show \"Beta\" badges",
    description: "Marks newer, still-evolving sections of the app with a Beta badge in the sidebar.",
    icon: Sparkles,
    defaultEnabled: true,
  },
  {
    id: "auto_collapse_sidebar",
    label: "Auto-collapse sidebar on navigation",
    description: "Automatically collapses the sidebar to icons-only after navigating on smaller screens.",
    icon: PanelLeftClose,
    defaultEnabled: false,
    experimental: true,
  },
  {
    id: "accent_glow",
    label: "Accent glow effects",
    description: "Adds a subtle glow behind primary buttons and the active sidebar item.",
    icon: Palette,
    defaultEnabled: false,
    experimental: true,
  },
]

export const FEATURE_FLAG_MAP: Record<FeatureFlagId, FeatureFlagDef> = FEATURE_FLAG_CATALOG.reduce(
  (map, f) => ({ ...map, [f.id]: f }),
  {} as Record<FeatureFlagId, FeatureFlagDef>
)
