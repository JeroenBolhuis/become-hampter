import { useRef, useState, type DragEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import type { SelectedPhoto } from '../types'

interface PhotoDropzoneProps {
  photo: SelectedPhoto | null
  onSelectFile: (file: File) => void
  onClear: () => void
  error: string | null
}

export function PhotoDropzone({
  photo,
  onSelectFile,
  onClear,
  error,
}: PhotoDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onSelectFile(file)
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onSelectFile(file)
          e.target.value = ''
        }}
      />

      {photo ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex h-[88px] items-center justify-center rounded-2xl border transition-all duration-200 ${
            isDragging
              ? 'border-dashed border-accent bg-surface-accent/70'
              : 'border-line-soft bg-surface-soft/70'
          }`}
        >
          <div className="animate-pop-in relative h-[68px] w-[68px]">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              title="Change photo"
              aria-label="Change photo"
              className="group block h-full w-full overflow-hidden rounded-xl border-2 border-surface bg-surface shadow-[0_3px_10px_rgba(31,26,22,0.08)] ring-1 ring-line-card transition duration-200 hover:scale-[1.03] hover:ring-line-hover active:scale-[0.98]"
            >
              <img
                src={photo.previewUrl}
                alt="Your uploaded photo"
                className="h-full w-full object-cover transition duration-200 group-hover:opacity-90"
              />
            </button>
            <button
              type="button"
              onClick={onClear}
              aria-label="Remove photo"
              title="Remove photo"
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-line-control bg-surface text-ink-subtle shadow-xs transition duration-150 hover:scale-105 hover:border-line-danger-hover hover:bg-surface-danger hover:text-ink-danger-soft active:scale-95"
            >
              <X className="h-3 w-3 stroke-[2.5]" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`group flex h-[88px] w-full items-center justify-center gap-3 rounded-2xl border border-dashed px-4 text-center transition-all duration-200 active:scale-[0.995] ${
            isDragging
              ? 'border-accent bg-surface-accent/70'
              : 'border-line-dropzone bg-surface-soft/60 hover:border-line-strong hover:bg-surface-hover'
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-inset text-ink-subtle transition-all duration-200 group-hover:scale-105 group-hover:bg-surface-accent-hover group-hover:text-accent">
            <ImagePlus className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium text-ink-soft transition-colors group-hover:text-ink">
            Drop photo or browse
          </span>
        </button>
      )}

      {error && (
        <p className="animate-fade-in mt-2 rounded-xl bg-surface-danger px-3 py-1.5 text-xs font-medium text-ink-danger-soft">
          {error}
        </p>
      )}
    </div>
  )
}
