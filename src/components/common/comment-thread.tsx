import { useMemo, useState } from "react"
import { toast } from "sonner"
import { MessageSquare, Send, Trash2 } from "lucide-react"

import type { CommentableResourceType } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MentionTextarea } from "@/components/forms"
import { useCommentStore, useAuthStore, useAchievementStore, useActivityCursorStore } from "@/store"
import { users } from "@/data"
import { formatRelativeTime, getInitials } from "@/lib/format"
import { cn } from "@/lib/utils"

interface CommentThreadProps {
  resourceType: CommentableResourceType
  resourceId: string
}

/** Renders comment body text with @mentions styled as inline highlights. */
function renderCommentBody(body: string) {
  const parts = body.split(/(@[A-Za-z]+(?:\s[A-Za-z]+)?)/g)
  return parts.map((part, i) => {
    if (part.startsWith("@") && users.some((u) => `@${u.name}` === part)) {
      return (
        <span key={i} className="font-medium text-primary">
          {part}
        </span>
      )
    }
    return <span key={i}>{part}</span>
  })
}

export function CommentThread({ resourceType, resourceId }: CommentThreadProps) {
  const comments = useCommentStore((s) => s.comments)
  const addComment = useCommentStore((s) => s.addComment)
  const deleteComment = useCommentStore((s) => s.deleteComment)
  const { user } = useAuthStore()
  const unlock = useAchievementStore((s) => s.unlock)
  const recordTouch = useActivityCursorStore((s) => s.recordTouch)
  const [draft, setDraft] = useState("")
  const [mentionedIds, setMentionedIds] = useState<string[]>([])

  const thread = useMemo(
    () =>
      comments
        .filter((c) => c.resourceType === resourceType && c.resourceId === resourceId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [comments, resourceType, resourceId]
  )

  function handleSubmit() {
    if (!draft.trim() || !user) return

    addComment({
      resourceType,
      resourceId,
      authorId: user.id,
      authorName: user.name,
      authorAvatar: user.avatar,
      body: draft.trim(),
      mentionedUserIds: mentionedIds,
    })

    recordTouch({
      resourceType,
      resourceId,
      actorId: user.id,
      actorName: user.name,
      actorAvatar: user.avatar,
      action: "left a comment",
    })

    if (mentionedIds.length > 0) {
      const mentionedNames = users.filter((u) => mentionedIds.includes(u.id)).map((u) => u.name)
      toast.success(`Comment posted \u2014 notified ${mentionedNames.join(", ")}`)
      unlock("first_mention")
    } else {
      toast.success("Comment posted")
    }

    setDraft("")
    setMentionedIds([])
  }

  function handleDelete(id: string) {
    deleteComment(id)
    toast.success("Comment deleted")
  }

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
        <MessageSquare className="h-4 w-4" />
        Comments {thread.length > 0 && <span className="text-muted-foreground">({thread.length})</span>}
      </p>

      {thread.length > 0 && (
        <div className="space-y-3">
          {thread.map((comment) => (
            <div key={comment.id} className="group flex items-start gap-2.5">
              <Avatar className="h-7 w-7 shrink-0">
                <AvatarImage src={comment.authorAvatar} alt={comment.authorName} />
                <AvatarFallback className="text-[10px]">{getInitials(comment.authorName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 rounded-md border border-border bg-secondary/20 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">{comment.authorName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-muted-foreground">{formatRelativeTime(comment.createdAt)}</span>
                    {comment.authorId === user?.id && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className={cn(
                          "focus-ring rounded text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                        )}
                        aria-label="Delete comment"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-0.5 whitespace-pre-wrap text-sm text-foreground">
                  {renderCommentBody(comment.body)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {user && (
        <div className="flex items-start gap-2.5">
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback className="text-[10px]">{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-2">
            <MentionTextarea
              value={draft}
              onChange={setDraft}
              onMentionsChange={setMentionedIds}
              users={users}
              rows={2}
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={handleSubmit} disabled={!draft.trim()}>
                <Send className="h-3.5 w-3.5" />
                Post comment
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
