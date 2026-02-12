import { useState } from 'react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import { cn } from '@/utils/cn'
import { Plus, Trash2, Search, Loader2 } from 'lucide-react'
import { EmojiUploadModal } from './EmojiUploadModal'
import type { Id } from '../../../../convex/_generated/dataModel'

interface CustomEmojiManagerProps {
  userName: string
  className?: string
}

export const CustomEmojiManager = ({ userName, className }: CustomEmojiManagerProps) => {
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<Id<"customEmoji"> | null>(null)

  const emoji = useQuery(api.emoji.list, {
    category: selectedCategory || undefined,
  })
  const categories = useQuery(api.emoji.getCategories)
  const deleteEmoji = useMutation(api.emoji.remove)

  // Filter emoji by search
  const filteredEmoji = emoji?.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (emojiId: Id<"customEmoji">) => {
    if (!confirm('Are you sure you want to delete this emoji?')) return

    setDeletingId(emojiId)
    try {
      await deleteEmoji({ emojiId, deleterName: userName })
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete emoji')
    } finally {
      setDeletingId(null)
    }
  }

  const handleCopyShortcode = (name: string) => {
    navigator.clipboard.writeText(`:${name}:`)
  }

  return (
    <div className={cn('bg-nova-secondary rounded-lg border border-border-subtle', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <h2 className="text-lg font-semibold text-white">Custom Emoji</h2>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent-primary text-white text-sm rounded hover:bg-accent-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Upload
        </button>
      </div>

      {/* Search and filters */}
      <div className="p-4 border-b border-border-subtle space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search emoji..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-nova-input border border-border-subtle rounded pl-9 pr-3 py-2 text-sm text-white placeholder-text-muted focus:outline-none focus:border-accent-primary"
          />
        </div>

        {/* Category filters */}
        {categories && categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={cn(
                'px-2 py-1 text-xs rounded transition-colors',
                selectedCategory === null
                  ? 'bg-accent-primary/20 text-accent-primary'
                  : 'bg-white/5 text-text-muted hover:bg-white/10'
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'px-2 py-1 text-xs rounded transition-colors',
                  selectedCategory === cat
                    ? 'bg-accent-primary/20 text-accent-primary'
                    : 'bg-white/5 text-text-muted hover:bg-white/10'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Emoji grid */}
      <div className="p-4">
        {emoji === undefined ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-text-muted" />
          </div>
        ) : filteredEmoji && filteredEmoji.length > 0 ? (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {filteredEmoji.map((e) => (
              <div
                key={e._id}
                className="group relative flex flex-col items-center"
              >
                {/* Emoji image */}
                <button
                  onClick={() => handleCopyShortcode(e.name)}
                  className="w-12 h-12 flex items-center justify-center bg-nova-input rounded-lg hover:bg-white/10 transition-colors relative"
                  title={`:${e.name}:`}
                >
                  <img
                    src={e.imageUrl}
                    alt={e.name}
                    className={cn(
                      'w-8 h-8 object-contain',
                      e.animated && 'animate-pulse'
                    )}
                  />
                  {/* Delete button */}
                  {e.uploadedBy === userName && (
                    <button
                      onClick={(ev) => {
                        ev.stopPropagation()
                        handleDelete(e._id)
                      }}
                      disabled={deletingId === e._id}
                      className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                      {deletingId === e._id ? (
                        <Loader2 className="h-3 w-3 animate-spin text-white" />
                      ) : (
                        <Trash2 className="h-3 w-3 text-white" />
                      )}
                    </button>
                  )}
                </button>
                {/* Name */}
                <span className="mt-1 text-xs text-text-muted truncate max-w-full px-1">
                  :{e.name}:
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-text-muted">
              {search ? 'No emoji found matching your search' : 'No custom emoji yet'}
            </p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="mt-3 text-accent-primary text-sm hover:underline"
            >
              Upload your first emoji
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      {emoji && emoji.length > 0 && (
        <div className="px-4 py-2 border-t border-border-subtle">
          <p className="text-xs text-text-muted">
            {emoji.length} custom emoji{emoji.length !== 1 && 's'}
          </p>
        </div>
      )}

      {/* Upload modal */}
      {showUploadModal && (
        <EmojiUploadModal
          onClose={() => setShowUploadModal(false)}
          userName={userName}
        />
      )}
    </div>
  )
}

export default CustomEmojiManager
