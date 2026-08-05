import { DollarSign, ShoppingCart, TrendingUp, Users } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/components/common/stat-card"
import { ShowcaseBlock } from "./showcase-block"

export function DataDisplaySection() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ShowcaseBlock title="Avatars" description="With image, fallback initials, and sizes">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src="https://api.dicebear.com/9.x/avataaars/svg?seed=Jane" alt="Jane" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>AM</AvatarFallback>
          </Avatar>
          <Avatar className="h-12 w-12">
            <AvatarImage src="https://api.dicebear.com/9.x/avataaars/svg?seed=Marcus" alt="Marcus" />
            <AvatarFallback>MR</AvatarFallback>
          </Avatar>
          <Avatar className="h-7 w-7">
            <AvatarFallback className="text-[10px]">SM</AvatarFallback>
          </Avatar>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Stat card" description="KPI cards with trend indicators, used across dashboards">
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Revenue" value="$48,290" change={12.4} trend="up" icon={DollarSign} />
          <StatCard label="Orders" value="1,204" change={-2.3} trend="down" icon={ShoppingCart} />
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Card" description="Base container with header, content, and footer" className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Team members</CardTitle>
            <CardDescription>Manage who has access to this workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This is the standard Card component — used as the base building block for
              nearly every panel in the dashboard.
            </p>
          </CardContent>
          <CardFooter className="gap-2">
            <Button size="sm">Invite member</Button>
            <Button size="sm" variant="outline">
              View all
            </Button>
          </CardFooter>
        </Card>
      </ShowcaseBlock>

      <ShowcaseBlock title="Tabs" description="Switch between related views">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-sm text-muted-foreground">Overview panel content goes here.</p>
          </TabsContent>
          <TabsContent value="analytics">
            <p className="text-sm text-muted-foreground">Analytics panel content goes here.</p>
          </TabsContent>
          <TabsContent value="reports">
            <p className="text-sm text-muted-foreground">Reports panel content goes here.</p>
          </TabsContent>
        </Tabs>
      </ShowcaseBlock>

      <ShowcaseBlock title="Accordion" description="Collapsible content sections">
        <Accordion type="single" collapsible>
          <AccordionItem value="item-1">
            <AccordionTrigger>What is Northline?</AccordionTrigger>
            <AccordionContent>A SaaS admin dashboard template built with React and Tailwind.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>Is it customizable?</AccordionTrigger>
            <AccordionContent>Yes — every component here is yours to restyle and extend.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </ShowcaseBlock>

      <ShowcaseBlock title="Scroll area" description="Custom-styled scrollable container">
        <ScrollArea className="h-40 rounded-md border border-border p-3">
          <div className="space-y-2">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <Users className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Scrollable row item {i + 1}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </ShowcaseBlock>

      <ShowcaseBlock title="Separator" description="Horizontal and vertical dividers">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Above the divider</p>
          <Separator />
          <p className="text-sm text-muted-foreground">Below the divider</p>
          <div className="flex h-8 items-center gap-3">
            <span className="flex items-center gap-1 text-sm">
              <TrendingUp className="h-3.5 w-3.5" /> Trending
            </span>
            <Separator orientation="vertical" />
            <span className="text-sm text-muted-foreground">Vertical divider</span>
          </div>
        </div>
      </ShowcaseBlock>
    </div>
  )
}
