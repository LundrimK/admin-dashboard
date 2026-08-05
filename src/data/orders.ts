import type { Order, OrderItem, OrderStatus } from "@/types"
import { resetSeed, randInt, pick, randomDate, randomId, CITIES } from "./mock-data"
import { customers } from "./customers"
import { products } from "./products"

const ORDER_STATUSES: OrderStatus[] = [
  "pending", "processing", "processing", "shipped", "shipped",
  "delivered", "delivered", "delivered", "cancelled", "refunded",
]

function statusToPaymentStatus(status: OrderStatus): Order["paymentStatus"] {
  if (status === "refunded") return "refunded"
  if (status === "cancelled") return "unpaid"
  if (status === "pending") return pick(["unpaid", "paid"] as const)
  return "paid"
}

export function generateOrders(count = 150): Order[] {
  resetSeed(707)
  return Array.from({ length: count }, (_, i) => {
    const customer = pick(customers)
    const itemCount = randInt(1, 4)
    const items: OrderItem[] = Array.from({ length: itemCount }, () => {
      const product = pick(products)
      const quantity = randInt(1, 3)
      return {
        productId: product.id,
        productName: product.name,
        quantity,
        price: product.price,
      }
    })
    const total = parseFloat(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    )
    const status = pick(ORDER_STATUSES)
    const location = pick(CITIES)

    return {
      id: randomId("ORD", i + 1),
      orderNumber: `#${randInt(100000, 999999)}`,
      customerId: customer.id,
      customerName: customer.name,
      customerAvatar: customer.avatar,
      items,
      total,
      status,
      paymentStatus: statusToPaymentStatus(status),
      createdAt: randomDate(365, 0),
      shippingAddress: {
        street: customer.address.street,
        city: location.city,
        state: location.state,
        zip: customer.address.zip,
        country: location.country,
      },
    }
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const orders = generateOrders()
