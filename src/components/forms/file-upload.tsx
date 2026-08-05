import { useCallback, useRef, useState } from "react"
import { File as FileIcon, Upload, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatBytes } from "@/lib/format"

interface FileUploadProps {
  files: File[]
  onChange: (files: File[]) => void
  accept?: string
  multiple?: boolean
  maxSizeMb?: number
}

export function FileUpload({ files, onChange, accept, multiple = true, maxSizeMb = 10 }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const addFiles = useCallback(
    (newFiles: FileList | null) => {
      if (!newFiles) return
      const valid = Array.from(newFiles).filter((f) => f.size <= maxSizeMb * 1024 * 1024)
      onChange(multiple ? [...files, ...valid] : valid.slice(0, 1))
    },
    [files, onChange, multiple, maxSizeMb]
  )

  function removeFile(index: number) {
    onChange(files.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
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
          addFiles(e.dataTransfer.files)
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border bg-secondary/30 px-4 py-8 text-center transition-colors hover:bg-secondary/60",
          isDragging && "border-primary bg-primary/5"
        )}
      >
        <Upload className="h-5 w-5 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">
          Drag & drop files here, or <span className="font-medium text-primary">browse</span>
        </p>
        <p className="text-[11px] text-muted-foreground/70">Max {maxSizeMb}MB per file</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((file, i) => (
            <li
              key={`${file.name}-${i}`}
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm"
            >
              <FileIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(file.size)}</span>
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="focus-ring shrink-0 rounded text-muted-foreground hover:text-destructive"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
