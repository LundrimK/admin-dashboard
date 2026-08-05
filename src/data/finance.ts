import type { RevenueDataPoint, Transaction } from "@/types"
import { resetSeed, randInt, randFloat, pick, randomId } from "./mock-data"

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

export function generateRevenueData(): RevenueDataPoint[] {
  resetSeed(1212)
  let base = 42000
  return MONTHS.map((month) => {
    base += randInt(-3000, 6500)
    const revenue = Math.max(20000, base)
    const expenses = parseFloat((revenue * randFloat(0.45, 0.68, 2)).toFixed(2))
    return {
      date: month,
      revenue: parseFloat(revenue.toFixed(2)),
      expenses,
      profit: parseFloat((revenue - expenses).toFixed(2)),
    }
  })
}

/**
 * Generates a plausible "same months, one year earlier" dataset for chart
 * comparison mode. Seeded independently so it reads as a distinct prior
 * trend rather than a shifted copy of the current period.
 */
export function generatePreviousPeriodRevenue(): RevenueDataPoint[] {
  resetSeed(9812)
  let base = 36000
  return MONTHS.map((month) => {
    base += randInt(-2500, 5500)
    const revenue = Math.max(16000, base)
    const expenses = parseFloat((revenue * randFloat(0.45, 0.68, 2)).toFixed(2))
    return {
      date: month,
      revenue: parseFloat(revenue.toFixed(2)),
      expenses,
      profit: parseFloat((revenue - expenses).toFixed(2)),
    }
  })
}

export function generateDailyRevenue(days = 30): RevenueDataPoint[] {
  resetSeed(1313)
  let base = 1200
  return Array.from({ length: days }, (_, i) => {
    base += randInt(-200, 350)
    const revenue = Math.max(300, base)
    const expenses = parseFloat((revenue * randFloat(0.4, 0.65, 2)).toFixed(2))
    const d = new Date("2026-07-08T00:00:00Z")
    d.setDate(d.getDate() - (days - 1 - i))
    return {
      date: d.toISOString(),
      revenue: parseFloat(revenue.toFixed(2)),
      expenses,
      profit: parseFloat((revenue - expenses).toFixed(2)),
    }
  })
}

const EXPENSE_CATEGORIES = ["Payroll", "Marketing", "Software", "Office", "Travel", "Utilities", "Legal"]
const INCOME_CATEGORIES = ["Product Sales", "Subscriptions", "Services", "Licensing"]
const ACCOUNTS = ["Business Checking", "Business Savings", "Credit Line"]

export function generateTransactions(count = 60): Transaction[] {
  resetSeed(1414)
  return Array.from({ length: count }, (_, i) => {
    const type: Transaction["type"] = pick(["income", "expense", "expense"] as const)
    const category = type === "income" ? pick(INCOME_CATEGORIES) : pick(EXPENSE_CATEGORIES)
    const d = new Date("2026-07-08T00:00:00Z")
    d.setDate(d.getDate() - randInt(0, 90))
    return {
      id: randomId("TRX", i + 1),
      description: `${category} ${type === "income" ? "payment received" : "expense"}`,
      category,
      amount: randFloat(50, 12000, 2),
      type,
      date: d.toISOString(),
      account: pick(ACCOUNTS),
    }
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export const revenueData = generateRevenueData()
export const previousPeriodRevenue = generatePreviousPeriodRevenue()
export const dailyRevenue = generateDailyRevenue()
export const transactions = generateTransactions()
