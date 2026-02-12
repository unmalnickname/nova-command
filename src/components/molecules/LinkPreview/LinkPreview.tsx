import { useState, useEffect } from 'react'
import { cn } from '@/utils/cn'
import { ExternalLink, Image as ImageIcon, Globe, X } from 'lucide-react'

interface LinkPreviewData {
  url: string
  title?: string
  description?: string
  image?: string
  siteName?: string
  favicon?: string
}

interface LinkPreviewProps {
  url: string
  onRemove?: () => void
  className?: string
}

// Extract domain from URL
function getDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname.replace('www.', '')
  } catch {
    return url
  }
}

// Check if URL is an image
function isImageUrl(url: string): boolean {
  return /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url)
}

// Check if URL is a video (YouTube, Vimeo, etc.)
function isVideoUrl(url: string): boolean {
  return /youtube\.com|youtu\.be|vimeo\.com|dailymotion\.com/i.test(url)
}

// Get YouTube video ID
function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  return match ? match[1] : null
}

// Get favicon URL
function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
  } catch {
    return ''
  }
}

export const LinkPreview = ({ url, onRemove, className }: LinkPreviewProps) => {
  const [preview, setPreview] = useState<LinkPreviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchPreview = async () => {
      setLoading(true)
      setError(false)

      try {
        // For images, just show the image directly
        if (isImageUrl(url)) {
          setPreview({
            url,
            image: url,
            siteName: getDomain(url),
          })
          setLoading(false)
          return
        }

        // For YouTube videos, extract metadata from URL
        const youtubeId = getYouTubeId(url)
        if (youtubeId) {
          setPreview({
            url,
            title: 'YouTube Video',
            image: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
            siteName: 'YouTube',
            favicon: getFaviconUrl('https://youtube.com'),
          })
          setLoading(false)
          return
        }

        // For other URLs, show basic preview with favicon
        setPreview({
          url,
          title: getDomain(url),
          siteName: getDomain(url),
          favicon: getFaviconUrl(url),
        })
        setLoading(false)
      } catch {
        setError(true)
        setLoading(false)
      }
    }

    fetchPreview()
  }, [url])

  if (loading) {
    return (
      <div className={cn('animate-pulse bg-nova-bg rounded-lg p-3 max-w-md', className)}>
        <div className="flex gap-3">
          <div className="w-16 h-16 bg-nova-input rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-nova-input rounded w-3/4" />
            <div className="h-3 bg-nova-input rounded w-1/2" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !preview) {
    return null
  }

  // Image preview
  if (isImageUrl(url)) {
    return (
      <div className={cn('relative group max-w-md', className)}>
        {onRemove && (
          <button
            onClick={onRemove}
            className="absolute -top-2 -right-2 p-1 bg-nova-secondary rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
          >
            <X className="h-3 w-3 text-text-muted" />
          </button>
        )}
        <a href={url} target="_blank" rel="noopener noreferrer">
          <img
            src={url}
            alt="Preview"
            className="rounded-lg max-h-80 object-cover hover:opacity-90 transition-opacity"
            onError={() => setError(true)}
          />
        </a>
      </div>
    )
  }

  // YouTube embed
  const youtubeId = getYouTubeId(url)
  if (youtubeId) {
    return (
      <div className={cn('relative group max-w-md', className)}>
        {onRemove && (
          <button
            onClick={onRemove}
            className="absolute -top-2 -right-2 p-1 bg-nova-secondary rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
          >
            <X className="h-3 w-3 text-text-muted" />
          </button>
        )}
        <div className="rounded-lg overflow-hidden border border-border-subtle">
          <div className="relative aspect-video">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}`}
              title="YouTube video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </div>
      </div>
    )
  }

  // Standard link preview card
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'block max-w-md bg-nova-bg border border-border-subtle rounded-lg overflow-hidden hover:bg-nova-input transition-colors group',
        className
      )}
    >
      <div className="flex">
        {/* Image thumbnail */}
        {preview.image && (
          <div className="w-24 h-24 flex-shrink-0 bg-nova-input">
            <img
              src={preview.image}
              alt=""
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none'
              }}
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 p-3 min-w-0">
          {/* Site info */}
          <div className="flex items-center gap-1.5 mb-1">
            {preview.favicon ? (
              <img src={preview.favicon} alt="" className="w-4 h-4" />
            ) : (
              <Globe className="w-4 h-4 text-text-muted" />
            )}
            <span className="text-xs text-text-muted truncate">
              {preview.siteName || getDomain(url)}
            </span>
            <ExternalLink className="w-3 h-3 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity ml-auto flex-shrink-0" />
          </div>

          {/* Title */}
          {preview.title && (
            <p className="text-sm font-medium text-brand-primary truncate">
              {preview.title}
            </p>
          )}

          {/* Description */}
          {preview.description && (
            <p className="text-xs text-text-muted line-clamp-2 mt-0.5">
              {preview.description}
            </p>
          )}
        </div>
      </div>
    </a>
  )
}

// Extract URLs from text
export function extractUrls(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g
  return text.match(urlRegex) || []
}

export default LinkPreview
