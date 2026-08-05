import * as XLSX from "xlsx"

import { useAchievementStore } from "@/store/achievement-store"

function trackExportAchievement() {
  useAchievementStore.getState().unlock("first_export")
}

/**
 * Convert an array of flat objects into a CSV string and trigger a download.
 */
export function exportToCsv<T extends object>(
  data: T[],
  filename: string
) {
  if (data.length === 0) return

  const headers = Object.keys(data[0] as Record<string, unknown>)
  const rows = data.map((row) =>
    headers
      .map((key) => {
        const value = (row as Record<string, unknown>)[key]
        const stringValue = value === null || value === undefined ? "" : String(value)
        // Escape quotes and wrap in quotes if it contains a comma, quote, or newline
        if (/[",\n]/.test(stringValue)) {
          return `"${stringValue.replace(/"/g, '""')}"`
        }
        return stringValue
      })
      .join(",")
  )

  const csvContent = [headers.join(","), ...rows].join("\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  downloadBlob(blob, `${filename}.csv`)
  trackExportAchievement()
}

/**
 * Convert an array of flat objects into an Excel workbook and trigger a download.
 */
export function exportToExcel<T extends object>(
  data: T[],
  filename: string,
  sheetName = "Sheet1"
) {
  if (data.length === 0) return

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  XLSX.writeFile(workbook, `${filename}.xlsx`)
  trackExportAchievement()
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
