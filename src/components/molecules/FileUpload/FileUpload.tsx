import { useState, useRef, useCallback } from 'react'
import { cn } from '@/utils/cn'
import { Upload, X, File, Image, FileText, Film, Music } from 'lucide-react'
import { useGenerateUploadUrl } from '@/features/messages/hooks'

interface FileUploadProps {
  onUpload: (file: UploadedFile) => void
  onCancel?: () => void
  maxSize?: number // in bytes
  allowedTypes?: string[]
  className?: string
}

export interface UploadedFile {
  storageId: string
  fileName: string
  fileType: string
  fileSize: number
}

const DEFAULT_MAX_SIZE = 10 * 1024 * 1024 // 10MB

export const FileUpload = ({
  onUpload,
  onCancel,
  maxSize = DEFAULT_MAX_SIZE,
  allowedTypes,
  className,
}: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const generateUploadUrl = useGenerateUploadUrl()

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return Image
    if (type.startsWith('video/')) return Film
    if (type.startsWith('audio/')) return Music
    if (type.includes('pdf') || type.includes('document')) return FileText
    return File
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `File too large. Maximum size is ${formatFileSize(maxSize)}`
    }
    if (allowedTypes && !allowedTypes.some((t) => file.type.match(t))) {
      return 'File type not allowed'
    }
    return null
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      const error = validateFile(file)
      if (error) {
        setError(error)
        return
      }
      setSelectedFile(file)
      setError(null)
    }
  }, [maxSize, allowedTypes])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const error = validateFile(file)
      if (error) {
        setError(error)
        return
      }
      setSelectedFile(file)
      setError(null)
    }
  }, [maxSize, allowedTypes])

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setProgress(0)
    setError(null)

    try {
      // Get upload URL from Convex
      const uploadUrl = await generateUploadUrl()

      // Upload the file
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': selectedFile.type },
        body: selectedFile,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const { storageId } = await response.json()

      setProgress(100)
      onUpload({
        storageId,
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        fileSize: selectedFile.size,
      })
    } catch (err) {
      setError('Upload failed. Please try again.')
      console.error('Upload error:', err)
    } finally {
      setIsUploading(false)
    }
  }

  const FileIcon = selectedFile ? getFileIcon(selectedFile.type) : Upload

  return (
    <div
      className={cn(
        'relative bg-nova-secondary border-2 border-dashed border-border-subtle rounded-xl p-6 transition-all',
        isDragging && 'border-brand-primary bg-brand-primary/10',
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        accept={allowedTypes?.join(',')}
        className="hidden"
      />

      {/* Close Button */}
      {onCancel && (
        <button
          onClick={onCancel}
          className="absolute top-2 right-2 p-1.5 hover:bg-nova-bg rounded-full transition-colors"
        >
          <X className="h-4 w-4 text-text-muted" />
        </button>
      )}

      {!selectedFile ? (
        // Drop Zone
        <div className="text-center">
          <Upload className="h-12 w-12 mx-auto mb-3 text-text-muted" />
          <p className="text-text-primary font-medium mb-1">
            {isDragging ? 'Drop file here' : 'Drag & drop a file'}
          </p>
          <p className="text-sm text-text-muted mb-4">
            or{' '}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-brand-primary hover:underline"
            >
              browse
            </button>
          </p>
          <p className="text-xs text-text-muted">
            Max size: {formatFileSize(maxSize)}
          </p>
        </div>
      ) : (
        // File Preview
        <div className="text-center">
          <FileIcon className="h-12 w-12 mx-auto mb-3 text-brand-primary" />
          <p className="text-text-primary font-medium mb-1 truncate max-w-xs mx-auto">
            {selectedFile.name}
          </p>
          <p className="text-sm text-text-muted mb-4">
            {formatFileSize(selectedFile.size)}
          </p>

          {isUploading ? (
            // Progress Bar
            <div className="w-full max-w-xs mx-auto">
              <div className="h-2 bg-nova-bg rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-text-muted mt-2">Uploading...</p>
            </div>
          ) : (
            // Action Buttons
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setSelectedFile(null)}
                className="px-4 py-2 text-sm bg-nova-bg hover:bg-nova-bg/80 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                className="px-4 py-2 text-sm bg-brand-primary hover:bg-brand-primary/80 text-white rounded-lg transition-colors"
              >
                Upload
              </button>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <p className="text-sm text-accent-danger mt-3 text-center">{error}</p>
      )}
    </div>
  )
}

export default FileUpload
