import { useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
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
          className={`flex h-[88px] items-center justify-center rounded-2xl border transition-all duration-200 ${
            isDragging
              ? 'border-dashed border-[#D97736] bg-[#FFF4EA]/70'
              : 'border-[#EAE4DC] bg-[#FAF8F4]/70'
          }`}
        >
          <div className="animate-pop-in relative h-[68px] w-[68px]">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              title="Change photo"
              aria-label="Change photo"
              className="group block h-full w-full overflow-hidden rounded-xl border-2 border-white bg-white shadow-[0_3px_10px_rgba(31,26,22,0.08)] ring-1 ring-[#E8E2D9] transition duration-200 hover:scale-[1.03] hover:ring-[#C8BEB2] active:scale-[0.98]"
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
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#E2D9CE] bg-white text-[#6E655D] shadow-xs transition duration-150 hover:scale-105 hover:border-[#F0C2BA] hover:bg-[#FEF2F0] hover:text-[#B84333] active:scale-95"
            >
              <X className="h-3 w-3 stroke-[2.5]" />
            </button>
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
          className={`group flex h-[88px] w-full items-center justify-center gap-3 rounded-2xl border border-dashed px-4 text-center transition-all duration-200 active:scale-[0.995] ${
            isDragging
              ? 'border-[#D97736] bg-[#FFF4EA]/70'
              : 'border-[#DDD5CA] bg-[#FAF8F4]/60 hover:border-[#BFB5A8] hover:bg-[#FAF7F2]'
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EFE8] text-[#6E655D] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#FFF3E6] group-hover:text-[#D97736]">
            <ImagePlus className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium text-[#4A423B] transition-colors group-hover:text-[#1F1A16]">
            Drop photo or browse
          </span>
        </button>
      )}

      {error && (
        <p className="animate-fade-in mt-2 rounded-xl bg-[#FEF2F0] px-3 py-1.5 text-xs font-medium text-[#B84333]">
          {error}
        </p>
      )}
    </div>
  )
}
