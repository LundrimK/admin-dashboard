import { Construction } from "lucide-react"

import { PageHeader } from "./page-header"
import { EmptyState } from "./empty-state"

interface PlaceholderPageProps {
  title: string
  description?: string
}

/**
 * Temporary stand-in for pages not yet built out. Each of these gets
 * replaced with a real page in an upcoming milestone.
 */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={Construction}
        title="This page is under construction"
        description="Full functionality for this section is coming in an upcoming milestone."
      />
    </div>
  )
}
