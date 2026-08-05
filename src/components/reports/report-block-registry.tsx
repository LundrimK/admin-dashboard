import type { LucideIcon } from "lucide-react"
import {
  Heading1,
  Text,
  BarChart3,
  PieChart,
  Table2,
  Minus,
  LayoutGrid,
} from "lucide-react"

import type { ReportBlockType } from "@/types"

export interface BlockDef {
  type: ReportBlockType
  label: string
  icon: LucideIcon
  defaultConfig: Record<string, string>
}

export const BLOCK_REGISTRY: BlockDef[] = [
  {
    type: "heading",
    label: "Heading",
    icon: Heading1,
    defaultConfig: { text: "Report Section" },
  },
  {
    type: "text",
    label: "Text",
    icon: Text,
    defaultConfig: { text: "Add your notes or commentary here." },
  },
  {
    type: "kpi_summary",
    label: "KPI Summary",
    icon: LayoutGrid,
    defaultConfig: {},
  },
  {
    type: "revenue_chart",
    label: "Revenue Chart",
    icon: BarChart3,
    defaultConfig: {},
  },
  {
    type: "category_chart",
    label: "Category Breakdown",
    icon: PieChart,
    defaultConfig: {},
  },
  {
    type: "orders_table",
    label: "Recent Orders Table",
    icon: Table2,
    defaultConfig: { limit: "8" },
  },
  {
    type: "divider",
    label: "Divider",
    icon: Minus,
    defaultConfig: {},
  },
]

export const BLOCK_MAP: Record<ReportBlockType, BlockDef> = BLOCK_REGISTRY.reduce(
  (map, b) => ({ ...map, [b.type]: b }),
  {} as Record<ReportBlockType, BlockDef>
)
