import type { NotificationItem } from "@/types"
import { customers, products } from "@/data"

type EventTemplate = Omit<NotificationItem, "id" | "timestamp" | "read">

/** Picks a random element from an array. */
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/**
 * Generates one plausible "just happened" event using real customer/product
 * names from the mock dataset, so injected events feel grounded rather than
 * generic. Used by the live activity simulator to make the app feel alive.
 */
export function generateLiveEvent(): EventTemplate {
  const customer = pick(customers)
  const product = pick(products)

  const templates: EventTemplate[] = [
    {
      title: "New order received",
      message: `${customer.name} just placed an order for ${product.name}.`,
      type: "success",
    },
    {
      title: "Payment received",
      message: `Payment confirmed for ${customer.name}'s recent order.`,
      type: "success",
    },
    {
      title: "Low stock warning",
      message: `${product.name} is running low — only a few units left.`,
      type: "warning",
    },
    {
      title: "New customer signup",
      message: `${customer.name} just created an account.`,
      type: "info",
    },
    {
      title: "Support ticket opened",
      message: `${customer.name} submitted a new support request.`,
      type: "info",
    },
    {
      title: "Order delivered",
      message: `An order for ${customer.name} was marked as delivered.`,
      type: "success",
    },
    {
      title: "Payment failed",
      message: `A payment attempt for ${customer.name} could not be processed.`,
      type: "error",
    },
  ]

  return pick(templates)
}
