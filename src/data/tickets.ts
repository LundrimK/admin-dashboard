import type { Ticket, TicketStatus, Priority, Conversation, Message } from "@/types"
import {
  resetSeed, randInt, pick, randomDate, randomId, randomName,
} from "./mock-data"
import { customers } from "./customers"

const TICKET_STATUSES: TicketStatus[] = ["open", "open", "in_progress", "in_progress", "resolved", "closed"]
const PRIORITIES: Priority[] = ["low", "medium", "medium", "high", "urgent"]

const SUBJECTS = [
  "Unable to reset my password",
  "Order hasn't arrived yet",
  "Requesting a refund for damaged item",
  "Question about subscription billing",
  "App crashes when uploading a file",
  "How do I change my shipping address?",
  "Payment failed but I was still charged",
  "Feature request: dark mode",
  "Cannot log in on mobile app",
  "Need an invoice copy for accounting",
  "Product arrived with missing parts",
  "How to cancel my subscription",
  "Integration with third-party API not working",
  "Export to CSV is failing",
  "Two-factor authentication not sending codes",
]

const AGENTS = ["Priya Shah", "Marcus Reed", "Sofia Chen", "Diego Alvarez", "Nina Patel"]

export function generateTickets(count = 70): Ticket[] {
  resetSeed(1010)
  return Array.from({ length: count }, (_, i) => {
    const customer = pick(customers)
    const createdAt = randomDate(180, 0)
    const updated = new Date(createdAt)
    updated.setHours(updated.getHours() + randInt(1, 240))

    return {
      id: randomId("TKT", i + 1),
      subject: pick(SUBJECTS),
      customerName: customer.name,
      customerAvatar: customer.avatar,
      status: pick(TICKET_STATUSES),
      priority: pick(PRIORITIES),
      assignedTo: pick(AGENTS),
      createdAt,
      updatedAt: updated.toISOString(),
      messageCount: randInt(1, 12),
    }
  }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

const SAMPLE_MESSAGES = [
  "Hey, just following up on this — any update?",
  "Thanks for reaching out! Let me look into that for you.",
  "I've attached a screenshot of the issue.",
  "That worked, thank you so much!",
  "Could you provide your order number so I can check?",
  "I'm still seeing the same error on my end.",
  "We've issued a fix, please try again and let us know.",
  "Appreciate your patience while we sort this out.",
]

export function generateConversations(count = 25): Conversation[] {
  resetSeed(1111)
  return Array.from({ length: count }, (_, i) => {
    const name = randomName()
    const messageCount = randInt(2, 8)
    const messages: Message[] = Array.from({ length: messageCount }, (_, m) => ({
      id: randomId(`MSG${i}`, m + 1),
      senderId: m % 2 === 0 ? `contact-${i}` : "agent-me",
      senderName: m % 2 === 0 ? name : "You",
      content: pick(SAMPLE_MESSAGES),
      timestamp: randomDate(14, 0),
      read: m < messageCount - 1,
    })).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

    const last = messages[messages.length - 1]

    return {
      id: randomId("CONV", i + 1),
      participantName: name,
      participantAvatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      lastMessage: last.content,
      lastMessageAt: last.timestamp,
      unreadCount: randInt(0, 3),
      messages,
    }
  }).sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
}

export const tickets = generateTickets()
export const conversations = generateConversations()
