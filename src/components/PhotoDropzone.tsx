import { useRef, useState } from 'react'
import { ImagePlus, Replace, X } from 'lucide-react'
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
        <div className="relative flex items-center gap-4 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F4]/70 p-3">
          <img
            src={photo.previewUrl}
            alt="Your uploaded photo"
            className="h-20 w-20 shrink-0 rounded-xl border border-[#E8E2D9] object-cover bg-white"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#1F1A16]">
              {photo.file.name}
            </p>
            <p className="mt-0.5 text-xs text-[#7D736A]">
              {(photo.file.size / 1024).toFixed(0)} KB · Ready to hampterize
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E2D9] bg-white px-2.5 py-1 text-xs font-medium text-[#4A423B] transition hover:border-[#D4CBBF] hover:text-[#1F1A16]"
              >
                <Replace className="h-3 w-3" />
                Swap photo
              </button>
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#8C8177] transition hover:bg-[#EFEAE2] hover:text-[#1F1A16]"
              >
                <X className="h-3 w-3" />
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
          className={`group flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-all duration-150 ${
            isDragging
              ? 'border-[#D97736] bg-[#FFF4EA]'
              : 'border-[#DFD7CC] bg-[#FAF8F4]/60 hover:border-[#D97736]/70 hover:bg-[#FFF9F2]'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF3E6] text-[#D97736] transition-transform duration-150 group-hover:scale-105">
            <ImagePlus className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#1F1A16]">
            Drop your photo here, or <span className="text-[#D97736]">browse</span>
          </p>
          <p className="mt-1 text-xs text-[#857A70]">
            PNG, JPG, or WebP (no GIFs) · You can also paste with Ctrl+V
          </p>
        </button>
      )}

      {error && (
        <p className="mt-2 rounded-xl bg-[#FEF2F0] px-3 py-2 text-xs font-medium text-[#B84333]">
          {error}
        </p>
      )}
    </div>
  )
}
