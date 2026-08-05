import type { Comment } from "@/types"
import { randomId } from "./mock-data"
import { orders } from "./orders"
import { tickets } from "./tickets"
import { users } from "./users"

function seedFor(resourceType: Comment["resourceType"], resourceId: string, index: number): Comment[] {
  const author1 = users[index % users.length]
  const author2 = users[(index + 3) % users.length]

  return [
    {
      id: randomId("CMT", index * 3 + 1),
      resourceType,
      resourceId,
      authorId: author1.id,
      authorName: author1.name,
      authorAvatar: author1.avatar,
      body: "Just double-checked this and everything looks good on our end.",
      mentionedUserIds: [],
      createdAt: new Date(Date.now() - (index + 2) * 3600_000).toISOString(),
    },
    {
      id: randomId("CMT", index * 3 + 2),
      resourceType,
      resourceId,
      authorId: author2.id,
      authorName: author2.name,
      authorAvatar: author2.avatar,
      body: `Thanks for the update @${author1.name}, following up shortly.`,
      mentionedUserIds: [author1.id],
      createdAt: new Date(Date.now() - (index + 1) * 3600_000).toISOString(),
    },
  ]
}

export function generateComments(): Comment[] {
  const comments: Comment[] = []

  // Seed comments on the first 3 orders and first 3 tickets so the feature
  // has real content to show without every record being empty.
  orders.slice(0, 3).forEach((order, i) => {
    comments.push(...seedFor("order", order.id, i))
  })
  tickets.slice(0, 3).forEach((ticket, i) => {
    comments.push(...seedFor("ticket", ticket.id, i + 3))
  })

  return comments
}

export const comments = generateComments()
