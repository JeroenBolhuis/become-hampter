import { useRef, useState } from 'react'
import { Check, ImagePlus, Replace, Trash2 } from 'lucide-react'
import { validateImageFile } from '../lib/imageUtils'

export interface SelectedPhoto {
  file: File
  previewUrl: string
}

interface PhotoDropzoneProps {
  photo: SelectedPhoto | null
  onSelect: (photo: SelectedPhoto) => void
  onClear: () => void
  error: string | null
  onError: (msg: string | null) => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatFileExt(file: File): string {
  if (file.type === 'image/png') return 'PNG'
  if (file.type === 'image/webp') return 'WebP'
  return 'JPG'
}

export function PhotoDropzone({
  photo,
  onSelect,
  onClear,
  error,
  onError,
}: PhotoDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = (file: File | undefined) => {
    if (!file) return
    const validationError = validateImageFile(file)
    if (validationError) {
      onError(validationError)
      return
    }
    onError(null)
    const previewUrl = URL.createObjectURL(file)
    onSelect({ file, previewUrl })
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {photo ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
          className={`flex h-[136px] items-center gap-4 rounded-2xl border-2 p-3 transition-all duration-150 ${
            isDragging
              ? 'border-dashed border-[#D97736] bg-[#FFF4EA]'
              : 'border-solid border-[#E8E2D9] bg-[#FAF8F4]/85'
          }`}
        >
          {/* Generous framed thumbnail */}
          <div className="relative h-[108px] w-[108px] shrink-0">
            <img
              src={photo.previewUrl}
              alt="Your uploaded photo"
              className="h-full w-full rounded-xl border-2 border-white bg-white object-cover shadow-[0_3px_10px_rgba(31,26,22,0.08)] ring-1 ring-[#E8E2D9]"
            />
            <span className="absolute -right-1.5 -bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#D97736] text-white shadow-xs ring-2 ring-white">
              <Check className="h-3 w-3 stroke-[2.75]" />
            </span>
          </div>

          {/* Info + actions */}
          <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-[#EFE9E0] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#6E655D]">
                  {formatFileExt(photo.file)}
                </span>
                <span className="text-[11px] font-medium text-[#857A70]">
                  {formatFileSize(photo.file.size)}
                </span>
              </div>
              <p className="mt-1.5 truncate text-sm font-semibold text-[#1F1A16]">
                {photo.file.name}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8C8177]">
                Drop another photo anytime to swap
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D9CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#3B332C] shadow-2xs transition hover:border-[#D97736] hover:text-[#D97736]"
              >
                <Replace className="h-3.5 w-3.5" />
                Swap photo
              </button>
              <button
                type="button"
                onClick={onClear}
                aria-label="Remove photo"
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#8C8177] transition hover:bg-[#FEF2F0] hover:text-[#B84333]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
          className={`group flex h-[136px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 text-center transition-all duration-150 ${
            isDragging
              ? 'border-[#D97736] bg-[#FFF4EA]'
              : 'border-[#DFD7CC] bg-[#FAF8F4]/60 hover:border-[#D97736]/70 hover:bg-[#FFF9F2]'
          }`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF3E6] text-[#D97736] transition-transform duration-150 group-hover:scale-105">
            <ImagePlus className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-[#1F1A16]">
            Drop your photo here, or <span className="text-[#D97736]">browse</span>
          </p>
          <p className="mt-0.5 text-xs text-[#857A70]">
            PNG, JPG, or WebP · Paste with Ctrl+V
          </p>
        </button>
      )}

      {error && (
        <p className="mt-2 rounded-xl bg-[#FEF2F0] px-3 py-1.5 text-xs font-medium text-[#B84333]">
          {error}
        </p>
      )}
    </div>
  )
}
