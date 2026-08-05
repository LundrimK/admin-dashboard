import { Download, Loader2, Mail, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ShowcaseBlock } from "./showcase-block"

export function ButtonsSection() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ShowcaseBlock title="Variants" description="Six visual styles for different levels of emphasis">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Sizes" description="Four sizes from compact to spacious">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Add item">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="With icons" description="Icons pair naturally on either side of the label">
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            <Plus className="h-4 w-4" />
            Add item
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button variant="destructive">
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <Button variant="secondary">
            <Mail className="h-4 w-4" />
            Send email
          </Button>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="States" description="Disabled and loading states">
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled>Disabled</Button>
          <Button disabled variant="outline">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading
          </Button>
          <Button variant="outline" disabled>
            Disabled outline
          </Button>
        </div>
      </ShowcaseBlock>
    </div>
  )
}
