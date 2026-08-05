export interface ParsedCsv {
  headers: string[]
  rows: string[][]
}

/**
 * Parses CSV text into headers + rows. Handles quoted fields (including
 * embedded commas, quotes, and newlines) without pulling in a dependency.
 *
 * Deliberately implemented by hand rather than reusing the `xlsx` package
 * for parsing: that package's published npm advisories concern parsing
 * untrusted spreadsheet input, which is exactly what a CSV import wizard
 * does. `xlsx` remains in this project only for writing exports.
 */
export function parseCsv(text: string): ParsedCsv {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false

  // Normalize line endings so \r\n and \r both behave like \n.
  const input = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n")

  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    const next = input[i + 1]

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        inQuotes = false
      } else {
        field += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
    } else if (char === ",") {
      row.push(field)
      field = ""
    } else if (char === "\n") {
      row.push(field)
      rows.push(row)
      row = []
      field = ""
    } else {
      field += char
    }
  }

  // Flush the final field/row if the input didn't end with a newline.
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  // Drop fully-empty trailing rows (common with trailing newlines).
  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.trim() !== ""))

  const [headerRow, ...dataRows] = nonEmptyRows
  return {
    headers: (headerRow ?? []).map((h) => h.trim()),
    rows: dataRows,
  }
}

/** Reads a File as text using FileReader, wrapped in a Promise. */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}
