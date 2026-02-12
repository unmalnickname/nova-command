import { useState, useRef, useCallback } from 'react'
import { useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import { cn } from '@/utils/cn'
import { X, Upload, ImagePlus, Loader2 } from 'lucide-react'

interface EmojiUploadModalProps {
  onClose: () => void
  onSuccess?: () => void
  userName: string
}

const MAX_FILE_SIZE = 256 * 1024 // 256KB
const ALLOWED_TYPES = ['image/png', 'image/gif', 'image/webp']

export const EmojiUploadModal = ({ onClose, onSuccess, userName }: EmojiUploadModalProps) => {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const generateUploadUrl = useMutation(api.emoji.generateUploadUrl)
  const uploadEmoji = useMutation(api.emoji.upload)

  const handleFileSelect = useCallback((selectedFile: File) => {
    setError(null)

    // Validate file type
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError('Please upload a PNG, GIF, or WebP image')
      return
    }

    // Validate file size
    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('File must be under 256KB')
      return
    }

    setFile(selectedFile)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(selectedFile)

    // Auto-generate name from filename if empty
    if (!name) {
      const baseName = selectedFile.name
        .replace(/\.[^/.]+$/, '') // Remove extension
        .replace(/[^a-zA-Z0-9_]/g, '_') // Replace invalid chars
        .toLowerCase()
      setName(baseName)
    }
  }, [name])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      handleFileSelect(droppedFile)
    }
  }, [handleFileSelect])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      handleFileSelect(selectedFile)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !name.trim()) return

    setIsUploading(true)
    setError(null)

    try {
      // Get upload URL from Convex
      const uploadUrl = await generateUploadUrl()

      // Upload the file to Convex storage
      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })

      if (!result.ok) {
        throw new Error('Failed to upload file')
      }

      const { storageId } = await result.json()

      // Create the emoji record
      await uploadEmoji({
        name: name.trim().toLowerCase(),
        storageId,
        uploadedBy: userName,
        category: category.trim() || undefined,
        animated: file.type === 'image/gif',
      })

      onSuccess?.()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload emoji')
    } finally {
      setIsUploading(false)
    }
  }

  const isValid = file && name.trim() && /^[a-zA-Z0-9_]+$/.test(name.trim())

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-nova-secondary border border-border-subtle rounded-lg w-full max-w-md shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
          <h2 className="text-lg font-semibold text-white">Upload Custom Emoji</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded transition-colors"
          >
            <X className="h-5 w-5 text-text-muted" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Drop zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className={cn(
              'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
              'hover:border-accent-primary hover:bg-accent-primary/5',
              preview ? 'border-accent-primary bg-accent-primary/5' : 'border-border-subtle'
            )}
          >
            {preview ? (
              <div className="flex flex-col items-center gap-3">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-16 h-16 object-contain"
                />
                <p className="text-sm text-text-muted">Click or drop to replace</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <ImagePlus className="h-10 w-10 text-text-muted" />
                <p className="text-sm text-white">Drop image here or click to browse</p>
                <p className="text-xs text-text-muted">PNG, GIF, or WebP - max 256KB</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.gif,.webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Emoji name */}
          <div>
            <label className="block text-sm font-medium text-white mb-1.5">
              Emoji Name
            </label>
            <div className="flex items-center gap-2">
              <span className="text-text-muted">:</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.toLowerCase())}
                placeholder="my_emoji"
                className="flex-1 bg-nova-input border border-border-subtle rounded px-3 py-2 text-sm text-white placeholder-text-muted focus:outline-none focus:border-accent-primary"
              />
              <span className="text-text-muted">:</span>
            </div>
            <p className="text-xs text-text-muted mt-1">
              Letters, numbers, and underscores only
            </p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-white mb-1.5">
              Category (optional)
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., reactions, memes, team"
              className="w-full bg-nova-input border border-border-subtle rounded px-3 py-2 text-sm text-white placeholder-text-muted focus:outline-none focus:border-accent-primary"
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Preview of usage */}
          {name.trim() && (
            <div className="p-3 bg-nova-input rounded">
              <p className="text-xs text-text-muted mb-1">Preview:</p>
              <p className="text-sm text-white">
                Type <code className="px-1 py-0.5 bg-black/20 rounded">:{name.trim()}:</code> to use this emoji
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-text-muted hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || isUploading}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors',
                isValid && !isUploading
                  ? 'bg-accent-primary text-white hover:bg-accent-primary/90'
                  : 'bg-white/10 text-text-muted cursor-not-allowed'
              )}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload Emoji
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EmojiUploadModal
