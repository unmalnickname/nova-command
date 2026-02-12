import { useState, useCallback } from 'react'
import { cn } from '@/utils/cn'
import { X, Search, Hash, MessageSquare, User } from 'lucide-react'
import { useSearchMessages } from '@/features/messages/hooks'
import type { Id } from '../../../../convex/_generated/dataModel'

interface SearchResult {
  _id: string
  content: string
  authorName: string
  channelName: string
  _creationTime: number
}

interface SearchModalProps {
  channelId?: Id<'channels'>
  channelName?: string
  onClose: () => void
  onResultClick?: (result: SearchResult) => void
  className?: string
}

export const SearchModal = ({
  channelId,
  channelName,
  onClose,
  onResultClick,
  className,
}: SearchModalProps) => {
  const [query, setQuery] = useState('')
  const [searchScope, setSearchScope] = useState<'channel' | 'all'>('channel')

  const results = useSearchMessages(
    query,
    searchScope === 'channel' ? channelId : undefined
  )

  const handleResultClick = useCallback((result: SearchResult) => {
    onResultClick?.(result)
    onClose()
  }, [onResultClick, onClose])

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()

    if (isToday) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          'relative w-full max-w-2xl bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden',
          className
        )}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <Search className="h-5 w-5 text-text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${searchScope === 'channel' ? `in #${channelName || 'channel'}` : 'all messages'}...`}
              className="flex-1 bg-transparent text-white placeholder:text-text-muted focus:outline-none text-lg"
              autoFocus
            />
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-nova-bg rounded-full transition-colors"
            >
              <X className="h-5 w-5 text-text-muted" />
            </button>
          </div>

          {/* Scope Toggle */}
          {channelId && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => setSearchScope('channel')}
                className={cn(
                  'px-3 py-1 text-sm rounded-md transition-colors',
                  searchScope === 'channel'
                    ? 'bg-brand-primary text-white'
                    : 'bg-nova-bg text-text-muted hover:text-text-primary'
                )}
              >
                <Hash className="h-3.5 w-3.5 inline mr-1.5" />
                This Channel
              </button>
              <button
                onClick={() => setSearchScope('all')}
                className={cn(
                  'px-3 py-1 text-sm rounded-md transition-colors',
                  searchScope === 'all'
                    ? 'bg-brand-primary text-white'
                    : 'bg-nova-bg text-text-muted hover:text-text-primary'
                )}
              >
                <MessageSquare className="h-3.5 w-3.5 inline mr-1.5" />
                All Channels
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {query.length < 2 ? (
            <div className="p-8 text-center text-text-muted">
              <Search className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Type at least 2 characters to search</p>
            </div>
          ) : results === undefined ? (
            <div className="p-8 text-center text-text-muted">
              <div className="animate-pulse">Searching...</div>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-text-muted">
              <p className="text-sm">No results found for "{query}"</p>
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {results.map((result) => (
                <button
                  key={result._id}
                  onClick={() => handleResultClick(result as unknown as SearchResult)}
                  className="w-full p-4 hover:bg-nova-bg transition-colors text-left"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <User className="h-4 w-4 text-text-muted" />
                    <span className="font-medium text-white">{result.authorName}</span>
                    <span className="text-text-muted text-xs">
                      in #{result.channelName}
                    </span>
                    <span className="text-text-muted text-xs ml-auto">
                      {formatDate(result._creationTime)}
                    </span>
                  </div>
                  <p className="text-sm text-text-secondary line-clamp-2">
                    {highlightQuery(result.content, query)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Keyboard Hints */}
        <div className="p-3 border-t border-border-subtle bg-nova-bg/50 flex items-center gap-4 text-xs text-text-muted">
          <span><kbd className="px-1.5 py-0.5 bg-nova-bg rounded text-[10px]">ESC</kbd> to close</span>
          <span><kbd className="px-1.5 py-0.5 bg-nova-bg rounded text-[10px]">ENTER</kbd> to select</span>
        </div>
      </div>
    </div>
  )
}

// Highlight matching text
function highlightQuery(text: string, query: string) {
  if (!query) return text

  const parts = text.split(new RegExp(`(${query})`, 'gi'))
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="bg-yellow-500/30 text-yellow-200 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  )
}

export default SearchModal
