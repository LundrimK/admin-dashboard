import { Settings2 } from "lucide-react"

import type { ReportBlock } from "@/types"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/common/empty-state"
import { BLOCK_MAP } from "./report-block-registry"

interface ReportBlockInspectorProps {
  block: ReportBlock | null
  onUpdate: (config: Record<string, string>) => void
}

export function ReportBlockInspector({ block, onUpdate }: ReportBlockInspectorProps) {
  if (!block) {
    return (
      <Card className="h-fit">
        <CardContent className="p-0">
          <EmptyState
            icon={Settings2}
            title="No block selected"
            description="Click a block on the canvas to edit its content."
            className="border-0 py-10"
          />
        </CardContent>
      </Card>
    )
  }

  const def = BLOCK_MAP[block.type]

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="text-sm">{def.label} settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {block.type === "heading" && (
          <div className="space-y-1.5">
            <Label htmlFor="block-heading">Heading text</Label>
            <Input
              id="block-heading"
              value={block.config.text ?? ""}
              onChange={(e) => onUpdate({ text: e.target.value })}
            />
          </div>
        )}

        {block.type === "text" && (
          <div className="space-y-1.5">
            <Label htmlFor="block-text">Body text</Label>
            <Textarea
              id="block-text"
              rows={5}
              value={block.config.text ?? ""}
              onChange={(e) => onUpdate({ text: e.target.value })}
            />
          </div>
        )}

        {block.type === "orders_table" && (
          <div className="space-y-1.5">
            <Label htmlFor="block-limit">Rows to show</Label>
            <Input
              id="block-limit"
              type="number"
              min={1}
              max={50}
              value={block.config.limit ?? "8"}
              onChange={(e) => onUpdate({ limit: e.target.value })}
            />
          </div>
        )}

        {(block.type === "kpi_summary" || block.type === "revenue_chart" || block.type === "category_chart") && (
          <p className="text-xs text-muted-foreground">
            This block pulls live data automatically &mdash; no configuration needed.
          </p>
        )}

        {block.type === "divider" && (
          <p className="text-xs text-muted-foreground">A simple horizontal rule to separate sections.</p>
        )}
      </CardContent>
    </Card>
  )
}
