import { cn } from '@/utils/cn'
import { X, Bookmark, User, Hash, MessageSquare, Trash2 } from 'lucide-react'
import { useBookmarks, useRemoveBookmark } from '@/features/messages/hooks'

interface BookmarksPanelProps {
  userName: string
  onClose: () => void
  onMessageClick?: (messageId: string, channelId: string) => void
  className?: string
}

export const BookmarksPanel = ({
  userName,
  onClose,
  onMessageClick,
  className,
}: BookmarksPanelProps) => {
  const { data: bookmarks, isLoading } = useBookmarks(userName)
  const removeBookmark = useRemoveBookmark()

  const handleRemove = async (messageId: string) => {
    try {
      await removeBookmark({
        messageId: messageId as Parameters<typeof removeBookmark>[0]['messageId'],
        userName,
      })
    } catch (error) {
      console.error('Failed to remove bookmark:', error)
    }
  }

  return (
    <div
      className={cn(
        'fixed right-0 top-0 h-full w-80 bg-nova-secondary border-l border-border-subtle shadow-2xl z-40 flex flex-col',
        className
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-amber-400" />
          <h3 className="font-semibold text-white">Bookmarks</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-nova-bg rounded-full transition-colors"
        >
          <X className="h-5 w-5 text-text-muted" />
        </button>
      </div>

      {/* User Info */}
      <div className="px-4 py-2 text-sm text-text-muted border-b border-border-subtle flex items-center gap-2">
        <User className="h-4 w-4" />
        {userName}'s bookmarks
      </div>

      {/* Bookmarks List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-pulse">
              <Bookmark className="h-12 w-12 mx-auto mb-3 text-text-muted opacity-30" />
              <p className="text-sm text-text-muted">Loading bookmarks...</p>
            </div>
          </div>
        ) : !bookmarks || bookmarks.length === 0 ? (
          <div className="p-8 text-center">
            <Bookmark className="h-12 w-12 mx-auto mb-3 text-text-muted opacity-30" />
            <p className="text-sm text-text-muted">No bookmarks yet</p>
            <p className="text-xs text-text-muted mt-1">
              Bookmark messages to save them here for later
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {bookmarks.map((bookmark) => (
              <div
                key={bookmark.id}
                className="p-4 hover:bg-nova-bg/50 transition-colors group"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => onMessageClick?.(bookmark.messageId, bookmark.message.channelId)}
                    className="flex-1 text-left"
                  >
                    {/* Channel indicator */}
                    <div className="flex items-center gap-1 mb-2 text-xs text-text-muted">
                      <Hash className="h-3 w-3" />
                      <span>{bookmark.message.channelName}</span>
                    </div>

                    {/* Author info */}
                    <div className="flex items-center gap-2 mb-1">
                      {bookmark.message.avatar ? (
                        <img
                          src={bookmark.message.avatar}
                          alt={bookmark.message.author}
                          className="h-5 w-5 rounded-full"
                        />
                      ) : (
                        <User className="h-4 w-4 text-text-muted" />
                      )}
                      <span
                        className="font-medium text-sm"
                        style={{ color: bookmark.message.color || '#ffffff' }}
                      >
                        {bookmark.message.author}
                      </span>
                      {bookmark.message.isAgent && (
                        <span className="text-[10px] px-1 py-0.5 bg-brand-primary/20 text-brand-primary rounded">
                          BOT
                        </span>
                      )}
                      <span className="text-text-muted text-xs">
                        {bookmark.message.timestamp}
                      </span>
                    </div>

                    {/* Message content */}
                    <p className="text-sm text-text-secondary line-clamp-3">
                      {bookmark.message.content}
                    </p>

                    {/* Note if present */}
                    {bookmark.note && (
                      <div className="mt-2 flex items-start gap-1 text-xs text-amber-400/80">
                        <MessageSquare className="h-3 w-3 mt-0.5 flex-shrink-0" />
                        <span className="italic">{bookmark.note}</span>
                      </div>
                    )}

                    {/* Bookmark timestamp */}
                    <p className="text-xs text-text-muted mt-2">
                      Bookmarked {formatBookmarkDate(bookmark.createdAt)}
                    </p>
                  </button>

                  {/* Remove button */}
                  <button
                    onClick={() => handleRemove(bookmark.messageId)}
                    className="p-1.5 hover:bg-red-500/20 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove bookmark"
                  >
                    <Trash2 className="h-4 w-4 text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {bookmarks && bookmarks.length > 0 && (
        <div className="p-3 border-t border-border-subtle text-xs text-text-muted text-center">
          {bookmarks.length} bookmark{bookmarks.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}

// Helper to format bookmark date
function formatBookmarkDate(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export default BookmarksPanel
