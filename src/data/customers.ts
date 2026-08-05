import type { Customer, Status } from "@/types"
import {
  resetSeed,
  randInt,
  randFloat,
  pick,
  randomDate,
  randomId,
  randomName,
  randomEmail,
  COMPANIES,
  CITIES,
} from "./mock-data"

const STATUSES: Status[] = ["active", "active", "active", "inactive", "pending"]

export function generateCustomers(count = 80): Customer[] {
  resetSeed(202)
  return Array.from({ length: count }, (_, i) => {
    const name = randomName()
    const location = pick(CITIES)
    return {
      id: randomId("CUS", i + 1),
      name,
      email: randomEmail(name),
      avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      phone: `+1 (${randInt(200, 999)}) ${randInt(200, 999)}-${randInt(1000, 9999)}`,
      company: rand30() ? pick(COMPANIES) : undefined,
      status: pick(STATUSES),
      totalOrders: randInt(0, 48),
      totalSpent: randFloat(0, 25000, 2),
      address: {
        street: `${randInt(100, 9999)} ${pick(["Main St", "Oak Ave", "Maple Dr", "Cedar Ln", "Elm St"])}`,
        city: location.city,
        state: location.state,
        zip: String(randInt(10000, 99999)),
        country: location.country,
      },
      joinedAt: randomDate(1000, 0),
    }
  })
}

function rand30() {
  return Math.random() > 0.3
}

export const customers = generateCustomers()
