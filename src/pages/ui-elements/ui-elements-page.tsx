import { PageHeader } from "@/components/common/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ButtonsSection } from "./buttons-section"
import { FormsSection } from "./forms-section"
import { FeedbackSection } from "./feedback-section"
import { OverlaysSection } from "./overlays-section"
import { DataDisplaySection } from "./data-display-section"

export default function UiElementsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="UI Elements"
        description="A living reference of every component used to build this dashboard, styled to match the Northline design system."
      />

      <Tabs defaultValue="buttons">
        <TabsList className="flex-wrap">
          <TabsTrigger value="buttons">Buttons</TabsTrigger>
          <TabsTrigger value="forms">Forms</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
          <TabsTrigger value="overlays">Overlays</TabsTrigger>
          <TabsTrigger value="data-display">Data Display</TabsTrigger>
        </TabsList>

        <TabsContent value="buttons">
          <ButtonsSection />
        </TabsContent>
        <TabsContent value="forms">
          <FormsSection />
        </TabsContent>
        <TabsContent value="feedback">
          <FeedbackSection />
        </TabsContent>
        <TabsContent value="overlays">
          <OverlaysSection />
        </TabsContent>
        <TabsContent value="data-display">
          <DataDisplaySection />
        </TabsContent>
      </Tabs>
    </div>
  )
}
