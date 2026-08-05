import { useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react"

import type { ImportFieldDef } from "@/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { parseCsv, readFileAsText, type ParsedCsv } from "@/utils/csv-parser"
import { cn } from "@/lib/utils"

type WizardStep = "upload" | "map" | "preview" | "done"

interface RowValidation {
  rowIndex: number
  errors: string[]
}

interface CsvImportWizardProps<T> {
  open: boolean
  onOpenChange: (open: boolean) => void
  entityLabel: string
  fields: ImportFieldDef[]
  buildRecord: (mapped: Record<string, string>, rowIndex: number) => T
  onImport: (records: T[]) => void
}

const NONE_VALUE = "__none__"

/**
 * A generic 3-step CSV import wizard: upload a file, map its columns to
 * target fields, preview + validate the mapped rows, then bulk-create
 * records. Parsing is done with a hand-rolled parser (see csv-parser.ts)
 * rather than the xlsx package, since xlsx's known advisories concern
 * parsing untrusted spreadsheet input.
 */
export function CsvImportWizard<T>({
  open,
  onOpenChange,
  entityLabel,
  fields,
  buildRecord,
  onImport,
}: CsvImportWizardProps<T>) {
  const [step, setStep] = useState<WizardStep>("upload")
  const [fileName, setFileName] = useState("")
  const [parsed, setParsed] = useState<ParsedCsv | null>(null)
  const [columnMap, setColumnMap] = useState<Record<string, string>>({})
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [importedCount, setImportedCount] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  function reset() {
    setStep("upload")
    setFileName("")
    setParsed(null)
    setColumnMap({})
    setIsProcessing(false)
    setImportedCount(0)
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset()
    onOpenChange(next)
  }

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
      toast.error("Please upload a .csv file")
      return
    }

    try {
      const text = await readFileAsText(file)
      const result = parseCsv(text)
      if (result.headers.length === 0 || result.rows.length === 0) {
        toast.error("This file doesn't contain any readable rows")
        return
      }

      const autoMap: Record<string, string> = {}
      fields.forEach((field) => {
        const normalizedField = field.label.toLowerCase().replace(/[^a-z0-9]/g, "")
        const matchIndex = result.headers.findIndex((h) => {
          const normalizedHeader = h.toLowerCase().replace(/[^a-z0-9]/g, "")
          return normalizedHeader === normalizedField || normalizedHeader === field.key.toLowerCase()
        })
        if (matchIndex !== -1) autoMap[field.key] = result.headers[matchIndex]
      })

      setFileName(file.name)
      setParsed(result)
      setColumnMap(autoMap)
      setStep("map")
    } catch {
      toast.error("Couldn't read that file. Please check the format and try again.")
    }
  }

  const mappedRows = useMemo(() => {
    if (!parsed) return []
    const headerIndex = new Map(parsed.headers.map((h, i) => [h, i]))

    return parsed.rows.map((row) => {
      const mapped: Record<string, string> = {}
      fields.forEach((field) => {
        const sourceColumn = columnMap[field.key]
        if (sourceColumn && headerIndex.has(sourceColumn)) {
          mapped[field.key] = (row[headerIndex.get(sourceColumn)!] ?? "").trim()
        } else {
          mapped[field.key] = ""
        }
      })
      return mapped
    })
  }, [parsed, columnMap, fields])

  const validation = useMemo<RowValidation[]>(() => {
    return mappedRows
      .map((mapped, rowIndex) => {
        const errors: string[] = []
        fields.forEach((field) => {
          const value = mapped[field.key] ?? ""
          if (field.required && !value) {
            errors.push(`${field.label} is required`)
          } else if (value && field.validate) {
            const error = field.validate(value)
            if (error) errors.push(`${field.label}: ${error}`)
          }
        })
        return { rowIndex, errors }
      })
      .filter((v) => v.errors.length > 0)
  }, [mappedRows, fields])

  const validRows = mappedRows.length - validation.length
  const requiredFieldsMapped = fields.filter((f) => f.required).every((f) => !!columnMap[f.key])

  function handleImport() {
    setIsProcessing(true)
    setTimeout(() => {
      const invalidIndices = new Set(validation.map((v) => v.rowIndex))
      const records = mappedRows
        .filter((_, i) => !invalidIndices.has(i))
        .map((mapped, i) => buildRecord(mapped, i))

      onImport(records)
      setImportedCount(records.length)
      setIsProcessing(false)
      setStep("done")
    }, 700)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import {entityLabel} from CSV</DialogTitle>
          <DialogDescription>
            {step === "upload" && "Upload a CSV file to bulk-create records."}
            {step === "map" && "Match each column in your file to a field."}
            {step === "preview" && "Review the data before importing."}
            {step === "done" && "Import complete."}
          </DialogDescription>
        </DialogHeader>

        {step !== "done" && (
          <div className="flex items-center gap-1.5">
            {(["upload", "map", "preview"] as const).map((s, i) => (
              <div key={s} className="flex flex-1 items-center gap-1.5">
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                    step === s
                      ? "bg-primary text-primary-foreground"
                      : ["upload", "map", "preview"].indexOf(step) > i
                      ? "bg-success/20 text-success"
                      : "bg-secondary text-muted-foreground"
                  )}
                >
                  {i + 1}
                </span>
                {i < 2 && <span className="h-px flex-1 bg-border" />}
              </div>
            ))}
          </div>
        )}

        {step === "upload" && (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              handleFile(e.dataTransfer.files[0])
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-secondary/30 px-4 py-12 text-center transition-colors hover:bg-secondary/60",
              isDragging && "border-primary bg-primary/5"
            )}
          >
            <Upload className="h-6 w-6 text-muted-foreground" />
            <p className="text-sm text-foreground">
              Drag & drop a CSV file here, or <span className="font-medium text-primary">browse</span>
            </p>
            <p className="text-xs text-muted-foreground">Only .csv files are supported</p>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
        )}

        {step === "map" && parsed && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-md border border-border bg-secondary/30 px-3 py-2 text-xs text-muted-foreground">
              <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
              {fileName} &middot; {parsed.rows.length} row{parsed.rows.length === 1 ? "" : "s"} detected
            </div>

            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {fields.map((field) => (
                <div key={field.key} className="flex items-center gap-3">
                  <div className="w-36 shrink-0 text-sm">
                    {field.label}
                    {field.required && <span className="text-destructive"> *</span>}
                  </div>
                  <Select
                    value={columnMap[field.key] ?? NONE_VALUE}
                    onValueChange={(v) =>
                      setColumnMap((prev) => ({ ...prev, [field.key]: v === NONE_VALUE ? "" : v }))
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Don't import" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE_VALUE}>Don't import</SelectItem>
                      {parsed.headers.map((h) => (
                        <SelectItem key={h} value={h}>
                          {h}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            {!requiredFieldsMapped && (
              <p className="flex items-center gap-1.5 text-xs text-warning">
                <AlertTriangle className="h-3.5 w-3.5" />
                Map all required fields to continue
              </p>
            )}
          </div>
        )}

        {step === "preview" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="success">{validRows} ready to import</Badge>
              {validation.length > 0 && (
                <Badge variant="destructive">{validation.length} with errors (will be skipped)</Badge>
              )}
            </div>

            <div className="max-h-80 overflow-auto rounded-md border border-border">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-secondary/50">
                  <tr className="border-b border-border">
                    <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Row</th>
                    {fields.map((f) => (
                      <th key={f.key} className="px-2 py-1.5 text-left font-medium text-muted-foreground">
                        {f.label}
                      </th>
                    ))}
                    <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mappedRows.slice(0, 50).map((row, i) => {
                    const rowErrors = validation.find((v) => v.rowIndex === i)
                    return (
                      <tr key={i} className={cn(rowErrors && "bg-destructive/5")}>
                        <td className="px-2 py-1.5 text-muted-foreground">{i + 1}</td>
                        {fields.map((f) => (
                          <td key={f.key} className="max-w-32 truncate px-2 py-1.5">
                            {row[f.key] || <span className="text-muted-foreground">&mdash;</span>}
                          </td>
                        ))}
                        <td className="px-2 py-1.5">
                          {rowErrors ? (
                            <span className="text-destructive" title={rowErrors.errors.join(", ")}>
                              {rowErrors.errors[0]}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-success">
                              <CheckCircle2 className="h-3 w-3" />
                              Valid
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {mappedRows.length > 50 && (
                <p className="border-t border-border px-2 py-1.5 text-center text-[11px] text-muted-foreground">
                  Showing first 50 of {mappedRows.length} rows
                </p>
              )}
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="font-medium text-foreground">
                {importedCount} {entityLabel.toLowerCase()} imported successfully
              </p>
              {validation.length > 0 && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {validation.length} row{validation.length === 1 ? "" : "s"} were skipped due to validation errors
                </p>
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          {step === "upload" && (
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
          )}
          {step === "map" && (
            <>
              <Button variant="outline" onClick={() => setStep("upload")}>
                Back
              </Button>
              <Button disabled={!requiredFieldsMapped} onClick={() => setStep("preview")}>
                Continue
              </Button>
            </>
          )}
          {step === "preview" && (
            <>
              <Button variant="outline" onClick={() => setStep("map")}>
                Back
              </Button>
              <Button onClick={handleImport} disabled={validRows === 0 || isProcessing}>
                {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
                Import {validRows} record{validRows === 1 ? "" : "s"}
              </Button>
            </>
          )}
          {step === "done" && <Button onClick={() => handleOpenChange(false)}>Done</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
