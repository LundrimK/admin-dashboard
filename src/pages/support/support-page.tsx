import { Link } from "react-router-dom"
import { LifeBuoy, MessageSquare, Ticket as TicketIcon, Clock, CheckCircle2 } from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import { StatCard } from "@/components/common/stat-card"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { StatusBadge } from "@/components/common/status-badge"
import { tickets, conversations } from "@/data"
import { formatRelativeTime, getInitials } from "@/lib/format"

export default function SupportPage() {
  const openTickets = tickets.filter((t) => t.status === "open").length
  const inProgress = tickets.filter((t) => t.status === "in_progress").length
  const resolvedToday = tickets.filter((t) => t.status === "resolved").length
  const avgResponse = "2h 14m"

  const recentTickets = tickets.slice(0, 6)
  const recentConversations = conversations.slice(0, 5)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support"
        description="Overview of your support operations."
        actions={
          <Button size="sm" asChild>
            <Link to="/tickets">
              <TicketIcon className="h-4 w-4" />
              View all tickets
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open Tickets" value={openTickets} icon={LifeBuoy} />
        <StatCard label="In Progress" value={inProgress} icon={Clock} />
        <StatCard label="Resolved" value={resolvedToday} icon={CheckCircle2} />
        <StatCard label="Avg. Response Time" value={avgResponse} icon={MessageSquare} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent tickets</CardTitle>
              <CardDescription>Latest support requests</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/tickets">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {recentTickets.map((ticket) => (
              <div key={ticket.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarImage src={ticket.customerAvatar} alt={ticket.customerName} />
                  <AvatarFallback className="text-xs">{getInitials(ticket.customerName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{ticket.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {ticket.customerName} &middot; {formatRelativeTime(ticket.updatedAt)}
                  </p>
                </div>
                <StatusBadge status={ticket.status} className="shrink-0" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent messages</CardTitle>
              <CardDescription>Latest conversations</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/messages">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {recentConversations.map((conv) => (
              <div key={conv.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarImage src={conv.participantAvatar} alt={conv.participantName} />
                  <AvatarFallback className="text-xs">{getInitials(conv.participantName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{conv.participantName}</p>
                  <p className="truncate text-xs text-muted-foreground">{conv.lastMessage}</p>
                </div>
                {conv.unreadCount > 0 && (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
