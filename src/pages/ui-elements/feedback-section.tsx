import { toast } from "sonner"
import { Bell, CheckCircle2, Package } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common/status-badge"
import { EmptyState } from "@/components/common/empty-state"
import { ShowcaseBlock } from "./showcase-block"

export function FeedbackSection() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ShowcaseBlock title="Badge variants" description="Six color variants for labels and tags">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Status badges" description="Auto-colored from any status string, used across every table">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="active" />
          <StatusBadge status="pending" />
          <StatusBadge status="inactive" />
          <StatusBadge status="suspended" />
          <StatusBadge status="delivered" />
          <StatusBadge status="cancelled" />
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Progress bar" description="Determinate progress indicator">
        <div className="space-y-4">
          <Progress value={25} />
          <Progress value={60} />
          <Progress value={90} />
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Skeleton" description="Loading placeholder for content still being fetched">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Toasts" description="Click to trigger each toast style" className="lg:col-span-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => toast("A new order was placed.")}>
            Default
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.success("Changes saved successfully.")}>
            Success
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.error("Something went wrong.")}>
            Error
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.warning("Your session expires soon.")}>
            Warning
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast("New message from Sofia Chen", {
                description: "Hey, can you check the latest ticket?",
                icon: <Bell className="h-4 w-4" />,
              })
            }
          >
            With description
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
                loading: "Uploading file...",
                success: "File uploaded successfully",
                error: "Upload failed",
              })
            }
          >
            Promise
          </Button>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Empty state" description="Consistent placeholder for empty lists and tables">
        <EmptyState
          icon={Package}
          title="No products yet"
          description="Get started by adding your first product."
          action={
            <Button size="sm">
              <CheckCircle2 className="h-4 w-4" />
              Add product
            </Button>
          }
          className="py-8"
        />
      </ShowcaseBlock>
    </div>
  )
}
