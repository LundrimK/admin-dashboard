// Deterministic pseudo-random generator so mock data is stable across reloads
// (no hydration mismatches, same "database" every run).
let seed = 42

export function resetSeed(value = 42) {
  seed = value
}

export function rand(): number {
  seed = (seed * 9301 + 49297) % 233280
  return seed / 233280
}

export function randInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min
}

export function randFloat(min: number, max: number, decimals = 2): number {
  const value = rand() * (max - min) + min
  return parseFloat(value.toFixed(decimals))
}

export function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)]
}

export function pickMany<T>(arr: readonly T[], count: number): T[] {
  const shuffled = [...arr].sort(() => rand() - 0.5)
  return shuffled.slice(0, count)
}

export function randomDate(daysBack: number, daysForward = 0): string {
  const now = new Date("2026-07-08T12:00:00Z")
  const offset = randInt(-daysBack, daysForward)
  const d = new Date(now)
  d.setDate(d.getDate() + offset)
  return d.toISOString()
}

export function randomId(prefix: string, index: number): string {
  return `${prefix}-${String(index).padStart(4, "0")}`
}

export const FIRST_NAMES = [
  "Olivia", "Liam", "Emma", "Noah", "Ava", "Ethan", "Sophia", "Mason",
  "Isabella", "Lucas", "Mia", "James", "Amelia", "Benjamin", "Harper",
  "Elijah", "Evelyn", "William", "Abigail", "Alexander", "Emily", "Michael",
  "Charlotte", "Daniel", "Aria", "Matthew", "Grace", "Henry", "Chloe",
  "Sebastian", "Zoey", "Jack", "Lily", "Owen", "Hannah", "Leo", "Layla",
  "Wyatt", "Nora", "Julian", "Ellie", "Nathan", "Riley", "Isaac", "Aubrey",
  "Dylan", "Scarlett", "Adrian", "Victoria", "Caleb",
] as const

export const LAST_NAMES = [
  "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson",
  "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee",
  "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez",
  "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright",
  "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green",
] as const

export const COMPANIES = [
  "Northwind Traders", "Initech Systems", "Globex Corporation", "Umbrella Labs",
  "Stark Industries", "Wayne Enterprises", "Hooli", "Soylent Corp",
  "Aperture Science", "Cyberdyne Systems", "Wonka Industries", "Acme Co",
  "Pied Piper", "Massive Dynamic", "Vandelay Industries", "Gringotts Ltd",
  "Oscorp", "Tyrell Corporation", "Buy n Large", "Prestige Worldwide",
] as const

export const DEPARTMENTS = [
  "Engineering", "Sales", "Marketing", "Support", "Finance", "HR",
  "Operations", "Product", "Design", "Legal",
] as const

export const CITIES = [
  { city: "New York", state: "NY", country: "USA" },
  { city: "San Francisco", state: "CA", country: "USA" },
  { city: "Austin", state: "TX", country: "USA" },
  { city: "Chicago", state: "IL", country: "USA" },
  { city: "Seattle", state: "WA", country: "USA" },
  { city: "London", state: "", country: "UK" },
  { city: "Berlin", state: "", country: "Germany" },
  { city: "Toronto", state: "ON", country: "Canada" },
  { city: "Sydney", state: "NSW", country: "Australia" },
  { city: "Singapore", state: "", country: "Singapore" },
] as const

export function randomName(): string {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
}

export function randomEmail(name: string): string {
  const handle = name.toLowerCase().replace(/\s+/g, ".")
  return `${handle}@${pick(["gmail.com", "outlook.com", "company.com", "protonmail.com"])}`
}

export function randomAvatarSeed(name: string): string {
  return name.replace(/\s+/g, "")
}
