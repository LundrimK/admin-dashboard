import type { Invoice, InvoiceStatus, Payment } from "@/types"
import { resetSeed, randInt, randFloat, pick, randomDate, randomId } from "./mock-data"
import { customers } from "./customers"

const INVOICE_STATUSES: InvoiceStatus[] = [
  "paid", "paid", "paid", "sent", "sent", "overdue", "draft", "cancelled",
]

export function generateInvoices(count = 90): Invoice[] {
  resetSeed(808)
  return Array.from({ length: count }, (_, i) => {
    const customer = pick(customers)
    const amount = randFloat(50, 8000, 2)
    const tax = parseFloat((amount * 0.08).toFixed(2))
    const issueDate = randomDate(365, 0)
    const due = new Date(issueDate)
    due.setDate(due.getDate() + 30)

    return {
      id: randomId("INVC", i + 1),
      invoiceNumber: `INV-${randInt(2025, 2026)}-${String(i + 1).padStart(4, "0")}`,
      customerId: customer.id,
      customerName: customer.name,
      amount,
      tax,
      total: parseFloat((amount + tax).toFixed(2)),
      status: pick(INVOICE_STATUSES),
      issueDate,
      dueDate: due.toISOString(),
    }
  }).sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
}

const PAYMENT_METHODS: Payment["method"][] = ["credit_card", "paypal", "bank_transfer", "cash"]
const PAYMENT_STATUSES: Payment["status"][] = ["completed", "completed", "completed", "pending", "failed", "refunded"]

export function generatePayments(count = 120): Payment[] {
  resetSeed(909)
  return Array.from({ length: count }, (_, i) => {
    const customer = pick(customers)
    return {
      id: randomId("PAY", i + 1),
      transactionId: `TXN${randInt(10000000, 99999999)}`,
      customerName: customer.name,
      amount: randFloat(20, 5000, 2),
      method: pick(PAYMENT_METHODS),
      status: pick(PAYMENT_STATUSES),
      date: randomDate(365, 0),
    }
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export const invoices = generateInvoices()
export const payments = generatePayments()
