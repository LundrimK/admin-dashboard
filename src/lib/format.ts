import { format, formatDistanceToNow, parseISO } from "date-fns"

/** Format a number as USD currency, e.g. 1234.5 -> "$1,234.50" */
export function formatCurrency(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/** Format a number with thousands separators, e.g. 12345 -> "12,345" */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value)
}

/** Format a number as a compact string, e.g. 1200 -> "1.2K" */
export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

/** Format a decimal as a percentage, e.g. 0.256 -> "25.6%" */
export function formatPercent(value: number, fractionDigits = 1): string {
  return `${(value * 100).toFixed(fractionDigits)}%`
}

/** Format an ISO date string or Date into a readable date, e.g. "Jul 8, 2026" */
export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "MMM d, yyyy")
}

/** Format an ISO date string or Date into date + time, e.g. "Jul 8, 2026, 3:45 PM" */
export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "MMM d, yyyy, h:mm a")
}

/** Format an ISO date string or Date as relative time, e.g. "3 hours ago" */
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return formatDistanceToNow(d, { addSuffix: true })
}

/** Get initials from a full name, e.g. "Jane Doe" -> "JD" */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return ""
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Truncate a string to a max length, appending an ellipsis if truncated */
export function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength).trimEnd()}...`
}

/** Format bytes into a human readable string, e.g. 1536 -> "1.5 KB" */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`
}

/** Capitalize the first letter of a string */
export function capitalize(value: string): string {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/** Convert a kebab or snake case string into a readable label, e.g. "in_progress" -> "In Progress" */
export function toLabel(value: string): string {
  return value
    .replace(/[-_]/g, " ")
    .split(" ")
    .map(capitalize)
    .join(" ")
}
