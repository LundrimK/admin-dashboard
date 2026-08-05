import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BLOCK_REGISTRY } from "./report-block-registry"

interface ReportBlockPaletteProps {
  onAddBlock: (type: (typeof BLOCK_REGISTRY)[number]["type"]) => void
}

export function ReportBlockPalette({ onAddBlock }: ReportBlockPaletteProps) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="text-sm">Add a block</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        {BLOCK_REGISTRY.map((block) => {
          const Icon = block.icon
          return (
            <button
              key={block.type}
              onClick={() => onAddBlock(block.type)}
              className="focus-ring flex flex-col items-center gap-1.5 rounded-md border border-border p-3 text-center transition-colors hover:border-primary hover:bg-primary/5"
            >
              <Icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-foreground">{block.label}</span>
            </button>
          )
        })}
      </CardContent>
    </Card>
  )
}
