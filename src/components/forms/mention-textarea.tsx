import { useMemo, useRef, useState } from "react"

import type { User } from "@/types"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/lib/format"
import { cn } from "@/lib/utils"

interface MentionTextareaProps {
  value: string
  onChange: (value: string) => void
  users: User[]
  onMentionsChange?: (mentionedUserIds: string[]) => void
  placeholder?: string
  rows?: number
}

/**
 * A textarea that detects "@" followed by characters and shows a filtered
 * user dropdown to insert a mention. Tracks which users are currently
 * mentioned in the text (by name match) via onMentionsChange.
 */
export function MentionTextarea({
  value,
  onChange,
  users,
  onMentionsChange,
  placeholder = "Write a comment... use @ to mention someone",
  rows = 3,
}: MentionTextareaProps) {
  const [showDropdown, setShowDropdown] = useState(false)
  const [query, setQuery] = useState("")
  const [mentionStart, setMentionStart] = useState<number | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const filteredUsers = useMemo(() => {
    if (!query) return users.slice(0, 6)
    return users.filter((u) => u.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
  }, [users, query])

  function extractMentionedUserIds(text: string): string[] {
    const mentioned = users.filter((u) => text.includes(`@${u.name}`))
    return mentioned.map((u) => u.id)
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const newValue = e.target.value
    const cursorPos = e.target.selectionStart
    onChange(newValue)
    onMentionsChange?.(extractMentionedUserIds(newValue))

    // Look backwards from the cursor for an unterminated "@word".
    const textBeforeCursor = newValue.slice(0, cursorPos)
    const match = textBeforeCursor.match(/@([\w\s]{0,30})$/)

    if (match) {
      setQuery(match[1].trim())
      setMentionStart(cursorPos - match[0].length)
      setShowDropdown(true)
      setActiveIndex(0)
    } else {
      setShowDropdown(false)
      setMentionStart(null)
    }
  }

  function insertMention(user: User) {
    if (mentionStart === null || !textareaRef.current) return
    const cursorPos = textareaRef.current.selectionStart
    const before = value.slice(0, mentionStart)
    const after = value.slice(cursorPos)
    const newValue = `${before}@${user.name} ${after}`

    onChange(newValue)
    onMentionsChange?.(extractMentionedUserIds(newValue))
    setShowDropdown(false)
    setMentionStart(null)

    // Restore focus and move cursor past the inserted mention.
    requestAnimationFrame(() => {
      const newCursorPos = before.length + user.name.length + 2
      textareaRef.current?.focus()
      textareaRef.current?.setSelectionRange(newCursorPos, newCursorPos)
    })
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!showDropdown || filteredUsers.length === 0) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % filteredUsers.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => (i - 1 + filteredUsers.length) % filteredUsers.length)
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault()
      insertMention(filteredUsers[activeIndex])
    } else if (e.key === "Escape") {
      setShowDropdown(false)
    }
  }

  return (
    <div className="relative">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
        placeholder={placeholder}
        rows={rows}
      />
      {showDropdown && filteredUsers.length > 0 && (
        <div className="absolute bottom-full left-0 z-20 mb-1 w-64 overflow-hidden rounded-md border border-border bg-popover shadow-md">
          <div className="max-h-48 overflow-y-auto p-1">
            {filteredUsers.map((user, i) => (
              <button
                key={user.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertMention(user)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition-colors",
                  i === activeIndex ? "bg-accent" : "hover:bg-accent"
                )}
              >
                <Avatar className="h-6 w-6">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="text-[9px]">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 truncate">{user.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
