import { useMemo, useState } from "react"
import { BookOpen, LifeBuoy, Mail, MessageSquare, Search, ThumbsUp, Compass } from "lucide-react"

import type { HelpArticle } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { helpArticles } from "@/data"
import { useOnboardingStore } from "@/store"
import { formatNumber } from "@/lib/format"

const FAQS = [
  { q: "How do I invite a new team member?", a: "Go to Users, click \"Add user,\" and fill in their details. They'll receive an email invitation to set up their account." },
  { q: "Can I export my data?", a: "Yes — most tables throughout the dashboard have Export CSV and Export Excel buttons in the toolbar." },
  { q: "How do I change my subscription plan?", a: "Visit Settings > Billing to view your current plan and change it at any time." },
  { q: "Is there an API available?", a: "This demo dashboard uses mock data only. In a production version, you'd connect these pages to a real backend API." },
]

export default function HelpPage() {
  const [search, setSearch] = useState("")
  const [activeArticle, setActiveArticle] = useState<HelpArticle | null>(null)
  const resetTour = useOnboardingStore((s) => s.resetTour)

  const filtered = useMemo(() => {
    if (!search.trim()) return helpArticles
    const q = search.toLowerCase()
    return helpArticles.filter(
      (a) => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    )
  }, [search])

  return (
    <div className="space-y-6">
      <PageHeader title="Help Center" description="Find answers and get support." />

      <div className="relative mx-auto max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search help articles..."
          className="pl-9"
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-foreground">Popular articles</h2>
        {filtered.length === 0 ? (
          <EmptyState icon={BookOpen} title="No articles found" description="Try a different search term." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <Card
                key={article.id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => setActiveArticle(article)}
              >
                <CardContent className="space-y-2 p-4">
                  <Badge variant="outline">{article.category}</Badge>
                  <p className="font-medium text-foreground">{article.title}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{article.excerpt}</p>
                  <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
                    <span>{formatNumber(article.views)} views</span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3" />
                      {formatNumber(article.helpful)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-foreground">Frequently asked questions</h2>
        <Card>
          <CardContent className="p-4">
            <Accordion type="single" collapsible>
              {FAQS.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger>{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-secondary/40">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10">
            <LifeBuoy className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-foreground">Still need help?</p>
            <p className="text-sm text-muted-foreground">Our support team is here for you.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => { resetTour(); window.location.href = "/" }}>
              <Compass className="h-4 w-4" />
              Restart tour
            </Button>
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4" />
              Email support
            </Button>
            <Button size="sm">
              <MessageSquare className="h-4 w-4" />
              Start live chat
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!activeArticle} onOpenChange={(open) => !open && setActiveArticle(null)}>
        <DialogContent className="sm:max-w-lg">
          {activeArticle && (
            <>
              <DialogHeader>
                <Badge variant="outline" className="mb-1 w-fit">{activeArticle.category}</Badge>
                <DialogTitle>{activeArticle.title}</DialogTitle>
                <DialogDescription>{activeArticle.excerpt}</DialogDescription>
              </DialogHeader>
              <p className="text-sm leading-relaxed text-foreground">{activeArticle.content}</p>
              <div className="flex items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
                <span>{formatNumber(activeArticle.views)} views</span>
                <span className="flex items-center gap-1">
                  <ThumbsUp className="h-3 w-3" />
                  {formatNumber(activeArticle.helpful)} found this helpful
                </span>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
