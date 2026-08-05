import type { Employee, Status } from "@/types"
import {
  resetSeed,
  randInt,
  pick,
  randomDate,
  randomId,
  randomName,
  randomEmail,
  DEPARTMENTS,
} from "./mock-data"

const STATUSES: Status[] = ["active", "active", "active", "inactive", "pending"]

const TITLES_BY_DEPT: Record<string, string[]> = {
  Engineering: ["Software Engineer", "Senior Engineer", "Engineering Manager", "DevOps Engineer", "QA Engineer"],
  Sales: ["Sales Rep", "Account Executive", "Sales Manager", "SDR"],
  Marketing: ["Marketing Specialist", "Content Strategist", "Growth Marketer", "Marketing Manager"],
  Support: ["Support Agent", "Support Lead", "Customer Success Manager"],
  Finance: ["Financial Analyst", "Accountant", "Controller"],
  HR: ["HR Generalist", "Recruiter", "HR Manager"],
  Operations: ["Operations Analyst", "Operations Manager"],
  Product: ["Product Manager", "Product Analyst"],
  Design: ["Product Designer", "UX Researcher", "Design Lead"],
  Legal: ["Legal Counsel", "Compliance Officer"],
}

export function generateEmployees(count = 50): Employee[] {
  resetSeed(303)
  const managers = Array.from({ length: 8 }, () => randomName())

  return Array.from({ length: count }, (_, i) => {
    const name = randomName()
    const department = pick(DEPARTMENTS)
    const titles = TITLES_BY_DEPT[department] ?? ["Specialist"]
    return {
      id: randomId("EMP", i + 1),
      name,
      email: randomEmail(name),
      avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      role: pick(titles),
      department,
      status: pick(STATUSES),
      salary: randInt(55, 220) * 1000,
      hireDate: randomDate(1500, 0),
      manager: pick(managers),
    }
  })
}

export const employees = generateEmployees()
