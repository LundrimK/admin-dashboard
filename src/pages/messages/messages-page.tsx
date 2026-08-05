import { useMemo, useState } from "react"
import { Send } from "lucide-react"

import type { Conversation, Message } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { conversations as seedConversations } from "@/data"
import { useDebounce } from "@/hooks/use-debounce"
import { cn } from "@/lib/utils"
import { formatRelativeTime, getInitials } from "@/lib/format"

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>(seedConversations)
  const [activeId, setActiveId] = useState<string | null>(seedConversations[0]?.id ?? null)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 200)
  const [draft, setDraft] = useState("")

  const filtered = useMemo(() => {
    if (!debouncedSearch.trim()) return conversations
    const q = debouncedSearch.toLowerCase()
    return conversations.filter((c) => c.participantName.toLowerCase().includes(q))
  }, [conversations, debouncedSearch])

  const active = conversations.find((c) => c.id === activeId) ?? null

  function selectConversation(id: string) {
    setActiveId(id)
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    )
  }

  function sendMessage() {
    if (!draft.trim() || !active) return
    const newMessage: Message = {
      id: `${active.id}-${active.messages.length + 1}`,
      senderId: "agent-me",
      senderName: "You",
      content: draft,
      timestamp: new Date().toISOString(),
      read: true,
    }
    setConversations((prev) =>
      prev.map((c) =>
        c.id === active.id
          ? {
              ...c,
              messages: [...c.messages, newMessage],
              lastMessage: draft,
              lastMessageAt: newMessage.timestamp,
            }
          : c
      )
    )
    setDraft("")
  }

  if (conversations.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Messages" description="Direct messages and conversations." />
        <EmptyState title="No conversations yet" description="Conversations will appear here." />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100svh-8.5rem)] flex-col">
      <PageHeader title="Messages" description="Direct messages and conversations." />

      <div className="mt-4 flex flex-1 overflow-hidden rounded-lg border border-border">
        {/* Conversation list */}
        <div className="flex w-full max-w-72 shrink-0 flex-col border-r border-border">
          <div className="border-b border-border p-3">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
            />
          </div>
          <ScrollArea className="flex-1">
            <div className="divide-y divide-border">
              {filtered.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => selectConversation(conv.id)}
                  className={cn(
                    "flex w-full items-start gap-2.5 p-3 text-left transition-colors hover:bg-surface-hover",
                    activeId === conv.id && "bg-accent"
                  )}
                >
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarImage src={conv.participantAvatar} alt={conv.participantName} />
                    <AvatarFallback className="text-xs">{getInitials(conv.participantName)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-sm font-medium text-foreground">{conv.participantName}</p>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {formatRelativeTime(conv.lastMessageAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-xs text-muted-foreground">{conv.lastMessage}</p>
                      {conv.unreadCount > 0 && (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Thread */}
        <div className="flex flex-1 flex-col">
          {active ? (
            <>
              <div className="flex items-center gap-2.5 border-b border-border p-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={active.participantAvatar} alt={active.participantName} />
                  <AvatarFallback className="text-xs">{getInitials(active.participantName)}</AvatarFallback>
                </Avatar>
                <p className="font-medium text-foreground">{active.participantName}</p>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {active.messages.map((msg) => {
                    const isMe = msg.senderId === "agent-me"
                    return (
                      <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                        <div
                          className={cn(
                            "max-w-xs rounded-lg px-3 py-2 text-sm sm:max-w-sm",
                            isMe
                              ? "rounded-br-sm bg-primary text-primary-foreground"
                              : "rounded-bl-sm bg-secondary text-secondary-foreground"
                          )}
                        >
                          <p>{msg.content}</p>
                          <p
                            className={cn(
                              "mt-1 text-[10px]",
                              isMe ? "text-primary-foreground/70" : "text-muted-foreground"
                            )}
                          >
                            {formatRelativeTime(msg.timestamp)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>

              <div className="flex items-center gap-2 border-t border-border p-3">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1"
                />
                <Button size="icon" onClick={sendMessage} disabled={!draft.trim()} aria-label="Send message">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              Select a conversation to start messaging
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
