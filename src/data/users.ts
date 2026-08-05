import type { User, UserRole, Status } from "@/types"
import {
  resetSeed,
  randInt,
  pick,
  randomDate,
  randomId,
  randomName,
  randomEmail,
  DEPARTMENTS,
  CITIES,
} from "./mock-data"

const ROLES: UserRole[] = ["admin", "manager", "editor", "viewer"]
const STATUSES: Status[] = ["active", "active", "active", "inactive", "pending", "suspended"]

export function generateUsers(count = 60): User[] {
  resetSeed(101)
  return Array.from({ length: count }, (_, i) => {
    const name = randomName()
    const location = pick(CITIES)
    return {
      id: randomId("USR", i + 1),
      name,
      email: randomEmail(name),
      avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      role: pick(ROLES),
      status: pick(STATUSES),
      phone: `+1 (${randInt(200, 999)}) ${randInt(200, 999)}-${randInt(1000, 9999)}`,
      location: `${location.city}${location.state ? ", " + location.state : ""}`,
      department: pick(DEPARTMENTS),
      joinedAt: randomDate(900, 0),
      lastActive: randomDate(30, 0),
    }
  })
}

export const users = generateUsers()
